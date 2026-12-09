import { sql, ready, reservedMap, imageSrc } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAdmin())) return deny();
  await ready();
  const u = new URL(req.url);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
  const from = u.searchParams.get("from") || today, to = u.searchParams.get("to") || from;
  const rows = await sql`select id, code, name, description, category, unit, price::float, stock, kind, active, sort, image_url,
    image is not null as has_image, extract(epoch from updated_at)::bigint::text as updated from products order by sort, id`;
  const res = await reservedMap(from, to);
  return Response.json({ products: rows.map((p: any) => ({ ...p, image: imageSrc(p), reserved: res.get(p.id) || 0 })) });
}

function clean(b: any) {
  const kind = b.kind === "sale" ? "sale" : "rent";
  const d: any = {
    code: String(b.code || "").trim().toUpperCase().slice(0, 12), name: String(b.name || "").trim().slice(0, 120),
    description: String(b.description || "").trim().slice(0, 1000), category: String(b.category || "").trim().slice(0, 60),
    unit: String(b.unit || "יחידה").trim().slice(0, 40), price: Math.max(0, Number(b.price) || 0),
    stock: Math.max(0, Math.floor(Number(b.stock) || 0)), kind, active: b.active !== false, sort: Math.floor(Number(b.sort) || 0),
  };
  return d;
}

function image(b: any): { buf: Buffer; type: string } | null | undefined {
  if (b.image === null) return null;
  const m = typeof b.image === "string" && b.image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return undefined;
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 1_500_000) throw new Error("התמונה גדולה מדי");
  return { buf, type: m[1] };
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return deny();
  await ready();
  const b = await req.json();
  const d = clean(b);
  if (!d.code || !d.name) return Response.json({ error: "צריך מק\"ט ושם" }, { status: 400 });
  let img; try { img = image(b); } catch (e: any) { return Response.json({ error: e.message }, { status: 400 }); }
  const [{ s }] = await sql`select coalesce(max(sort), 0) + 10 as s from products`;
  try {
    const [p] = await sql`insert into products (code, name, description, category, unit, price, stock, kind, active, sort, image, image_type)
      values (${d.code}, ${d.name}, ${d.description}, ${d.category}, ${d.unit}, ${d.price}, ${d.stock}, ${d.kind}, ${d.active}, ${d.sort || s},
        ${img ? img.buf : null}, ${img ? img.type : null}) returning id`;
    return Response.json({ id: p.id });
  } catch (e: any) {
    if (e.code === "23505") return Response.json({ error: "המק\"ט הזה כבר קיים" }, { status: 409 });
    throw e;
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return deny();
  await ready();
  const b = await req.json();
  const id = Number(b.id);
  const d = clean(b);
  if (!d.code || !d.name) return Response.json({ error: "צריך מק\"ט ושם" }, { status: 400 });
  let img; try { img = image(b); } catch (e: any) { return Response.json({ error: e.message }, { status: 400 }); }
  try {
    await sql`update products set code = ${d.code}, name = ${d.name}, description = ${d.description}, category = ${d.category}, unit = ${d.unit},
      price = ${d.price}, stock = ${d.stock}, kind = ${d.kind}, active = ${d.active}, sort = ${d.sort}, updated_at = now() where id = ${id}`;
    if (img) await sql`update products set image = ${img.buf}, image_type = ${img.type}, updated_at = now() where id = ${id}`;
    if (img === null) await sql`update products set image = null, image_type = null, image_url = null, updated_at = now() where id = ${id}`;
  } catch (e: any) {
    if (e.code === "23505") return Response.json({ error: "המק\"ט הזה כבר קיים" }, { status: 409 });
    throw e;
  }
  return Response.json({ ok: true });
}
