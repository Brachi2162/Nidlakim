import postgres from "postgres";
import { SEED, DEFAULT_SETTINGS, CATALOG_VERSION } from "./seed";
import { MEDIA_VERSION, applyMedia } from "./media";

const url = process.env.DATABASE_URL;

declare global { var __sql: postgres.Sql | undefined; var __ready: Promise<void> | undefined; }

export const sql: postgres.Sql =
  globalThis.__sql ??
  (globalThis.__sql = postgres(url || "postgres://missing", {
    ssl: url && !/localhost|127\.0\.0\.1/.test(url) ? "require" : false,
    max: 5,
    idle_timeout: 20,
    prepare: false,
  }));

// Builds the tables on first run and loads the opening catalog, so nothing has to be run by hand in Neon.
export function ready() {
  if (!url) throw new Error("DATABASE_URL חסר בהגדרות האתר");
  return (globalThis.__ready ??= init().catch((e) => { globalThis.__ready = undefined; throw e; }));
}

const DDL = `
      create table if not exists settings (key text primary key, value text not null);
      create table if not exists products (
        id serial primary key, code text unique not null, name text not null, description text not null default '',
        category text not null default '', unit text not null default 'יחידה', price numeric(10,2) not null default 0,
        stock int not null default 0, kind text not null default 'rent', active boolean not null default true,
        image_url text, image bytea, image_type text, sort int not null default 0, created_at timestamptz default now(),
        updated_at timestamptz not null default now());
      create table if not exists orders (
        id serial primary key, token text unique not null, created_at timestamptz not null default now(),
        status text not null default 'new', customer_name text not null, institution text not null default '',
        phone text not null, email text not null, event_date date not null, pickup_date date not null, return_date date not null,
        pickup_method text not null default 'self', pickup_time text not null default '', address text not null default '',
        notes text not null default '', payment_method text not null default 'on_pickup', paid boolean not null default false,
        paid_at timestamptz, subtotal numeric(10,2) not null default 0, delivery_fee numeric(10,2) not null default 0,
        total numeric(10,2) not null default 0, deposit numeric(10,2) not null default 0, deposit_status text not null default 'pending',
        signature text not null default '', signed_name text not null default '', terms_text text not null default '',
        signed_at timestamptz, admin_notes text not null default '');
      create table if not exists order_items (
        id serial primary key, order_id int not null references orders(id) on delete cascade,
        product_id int not null references products(id), code text not null, name text not null,
        qty int not null check (qty > 0), price numeric(10,2) not null);
      create table if not exists order_events (
        id serial primary key, order_id int not null references orders(id) on delete cascade,
        at timestamptz not null default now(), text text not null);
      create index if not exists orders_dates on orders (pickup_date, return_date);
      create index if not exists items_order on order_items (order_id);
      create index if not exists items_product on order_items (product_id);
      create table if not exists customers (
        id serial primary key, email text unique not null, name text not null default '', phone text not null default '',
        institution text not null default '', google_sub text unique, created_at timestamptz not null default now());
      create table if not exists login_codes (
        id serial primary key, email text not null, code_hash text not null, expires_at timestamptz not null,
        attempts int not null default 0, used boolean not null default false, created_at timestamptz not null default now());
      create index if not exists login_codes_email on login_codes (email, created_at);
      create table if not exists sessions (
        token_hash text primary key, customer_id int not null references customers(id) on delete cascade,
        expires_at timestamptz not null, created_at timestamptz not null default now());
      alter table orders add column if not exists customer_id int references customers(id);
      alter table orders add column if not exists client_key text;
      alter table products add column if not exists images text[] not null default '{}';
      create unique index if not exists orders_client_key on orders (client_key);
      alter table customers add column if not exists username text;
      alter table customers add column if not exists password_hash text;
      alter table customers add column if not exists failed_logins int not null default 0;
      alter table customers add column if not exists locked_until timestamptz;
      create unique index if not exists customers_username on customers (lower(username));
      create table if not exists contact_messages (
        id serial primary key, created_at timestamptz not null default now(), kind text not null default 'message',
        name text not null default '', contact text not null default '', text text not null, customer_id int references customers(id),
        handled boolean not null default false);
      create table if not exists bundle_items (
        bundle_id int not null references products(id) on delete cascade, product_id int not null references products(id),
        qty int not null check (qty > 0), primary key (bundle_id, product_id));
`;
// A stamp of the schema, settings keys and catalog version. When the database already carries it, startup is one quick query.
const STAMP = (() => { const t = DDL + Object.keys(DEFAULT_SETTINGS).join(",") + CATALOG_VERSION + "|media" + MEDIA_VERSION; let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return CATALOG_VERSION + ":" + (h >>> 0).toString(36); })();

async function init() {
  try {
    const [r] = await sql`select value from settings where key = 'schema_stamp'`;
    if (r?.value === STAMP) return;
  } catch {}
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(424242)`;
    await tx.unsafe(DDL);
    const rows = Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value }));
    await tx`insert into settings ${tx(rows, "key", "value")} on conflict do nothing`;
    // Loads the catalog. When a new catalog version arrives, the old products are hidden (old orders keep pointing at them)
    // and the new catalog goes in with its bundles.
    const [{ value: ver }] = await tx`select value from settings where key = 'catalog_version'`;
    if (ver !== CATALOG_VERSION) {
      await tx`update products set active = false, code = code || '-old' || id::text where code not like '%-old%'`;
      let i = 0;
      const ids = new Map<string, number>();
      for (const p of SEED) {
        const [r] = await tx`insert into products (code, name, description, category, unit, price, stock, kind, image_url, sort)
          values (${p.code}, ${p.name}, ${p.description}, ${p.category}, ${p.unit}, ${p.price}, ${p.stock}, ${p.kind}, ${p.image ?? null}, ${i++ * 10}) returning id`;
        ids.set(p.code, r.id);
      }
      for (const p of SEED) for (const [c, q] of p.parts || [])
        await tx`insert into bundle_items (bundle_id, product_id, qty) values (${ids.get(p.code)!}, ${ids.get(c)!}, ${q})`;
      await tx`update settings set value = ${CATALOG_VERSION} where key = 'catalog_version'`;
    }
    const [mv] = await tx`select value from settings where key = 'media_version'`;
    if (mv?.value !== MEDIA_VERSION) {
      await applyMedia(tx);
      await tx`insert into settings (key, value) values ('media_version', ${MEDIA_VERSION}) on conflict (key) do update set value = excluded.value`;
    }
    await tx`insert into settings (key, value) values ('schema_stamp', ${STAMP}) on conflict (key) do update set value = excluded.value`;
  });
}

export async function getSettings(): Promise<Record<string, string>> {
  await ready();
  const rows = await sql`select key, value from settings`;
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export const ACTIVE = ["new", "approved", "picked_up"];

// How many units of each product are taken in the date range.
// Rental items are held from pickup to return (an order already picked up that's late stays held until it comes back).
// Sale items leave stock for good once ordered and not cancelled. A bundle holds each of its parts.
export async function reservedMap(from: string, to: string, tx: postgres.Sql | postgres.TransactionSql = sql, excludeOrder = 0) {
  const rows = await tx`
    with lines as (
      select o.status, o.pickup_date, o.return_date, i.product_id, i.qty
      from order_items i join orders o on o.id = i.order_id
      where o.id <> ${excludeOrder} and o.status <> 'cancelled'),
    exp as (
      select l.status, l.pickup_date, l.return_date, l.product_id as pid, l.qty as q from lines l
      union all
      select l.status, l.pickup_date, l.return_date, b.product_id, l.qty * b.qty from lines l join bundle_items b on b.bundle_id = l.product_id)
    select e.pid as product_id, sum(e.q)::int as qty from exp e join products p on p.id = e.pid
    where p.kind = 'sale'
      or (p.kind = 'rent' and e.status in ('new','approved','picked_up')
          and e.pickup_date <= ${to}::date
          and (case when e.status = 'picked_up' then greatest(e.return_date, current_date) else e.return_date end) >= ${from}::date)
    group by e.pid`;
  return new Map<number, number>(rows.map((r) => [r.product_id as number, r.qty as number]));
}

export type Part = { bundle_id: number; product_id: number; qty: number; code: string; name: string };
export async function bundleParts(tx: postgres.Sql | postgres.TransactionSql = sql): Promise<Map<number, Part[]>> {
  const rows = await tx`select b.bundle_id, b.product_id, b.qty, p.code, p.name from bundle_items b join products p on p.id = b.product_id order by p.code`;
  const m = new Map<number, Part[]>();
  for (const r of rows as any as Part[]) m.set(r.bundle_id, [...(m.get(r.bundle_id) || []), r]);
  return m;
}

// How many of a product can be ordered: for a bundle, by its scarcest part.
export function freeOf(p: { id: number; kind: string; stock: number }, stockById: Map<number, number>, reserved: Map<number, number>, parts: Map<number, Part[]>) {
  if (p.kind !== "bundle") return Math.max(0, p.stock - (reserved.get(p.id) || 0));
  const ps = parts.get(p.id) || [];
  if (!ps.length) return 0;
  return Math.max(0, Math.min(...ps.map((x) => Math.floor(((stockById.get(x.product_id) || 0) - (reserved.get(x.product_id) || 0)) / x.qty))));
}

export function imageSrc(p: { id: number; image_url: string | null; has_image?: boolean; updated?: string }) {
  if (p.has_image) return `/api/img/${p.id}?v=${p.updated ?? ""}`;
  return p.image_url || "";
}

// The team: these addresses get order and message emails, and after verified sign-in they see management.
export function adminEmails(s: Record<string, string>) {
  return (s.admin_emails || s.email || "").split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@"));
}

export function fillTerms(s: Record<string, string>) {
  return (s.terms || "").replace(/\{(\w+)\}/g, (_, k) => s[k] ?? "");
}
