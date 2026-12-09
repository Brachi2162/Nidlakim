import postgres from "postgres";
import { SEED, DEFAULT_SETTINGS } from "./seed";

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

async function init() {
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(424242)`;
    await tx.unsafe(`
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
    `);
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS))
      await tx`insert into settings (key, value) values (${k}, ${v}) on conflict do nothing`;
    const [{ n }] = await tx`select count(*)::int as n from products`;
    if (n === 0) {
      let i = 0;
      for (const p of SEED)
        await tx`insert into products (code, name, description, category, unit, price, stock, kind, image_url, sort)
          values (${p.code}, ${p.name}, ${p.description}, ${p.category}, ${p.unit}, ${p.price}, ${p.stock}, ${p.kind}, ${p.image ?? null}, ${i++ * 10})`;
    }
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
// Sale items leave stock for good once ordered and not cancelled.
export async function reservedMap(from: string, to: string, tx: postgres.Sql | postgres.TransactionSql = sql, excludeOrder = 0) {
  const rows = await tx`
    select i.product_id, sum(i.qty)::int as qty
    from order_items i join orders o on o.id = i.order_id join products p on p.id = i.product_id
    where o.id <> ${excludeOrder} and (
      (p.kind = 'sale' and o.status <> 'cancelled')
      or (p.kind = 'rent' and o.status in ('new','approved','picked_up')
          and o.pickup_date <= ${to}::date
          and (case when o.status = 'picked_up' then greatest(o.return_date, current_date) else o.return_date end) >= ${from}::date))
    group by i.product_id`;
  return new Map<number, number>(rows.map((r) => [r.product_id as number, r.qty as number]));
}

export function imageSrc(p: { id: number; image_url: string | null; has_image?: boolean; updated?: string }) {
  if (p.has_image) return `/api/img/${p.id}?v=${p.updated ?? ""}`;
  return p.image_url || "";
}

export function fillTerms(s: Record<string, string>) {
  return (s.terms || "").replace(/\{(\w+)\}/g, (_, k) => s[k] ?? "");
}
