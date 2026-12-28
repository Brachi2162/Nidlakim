import { revalidatePath } from "next/cache";
import { sql, ready, reservedMap, imageSrc, bundleParts, freeOf } from "@/lib/db";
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
  const parts = await bundleParts();
  const stockById = new Map<number, number>(rows.map((r: any) => [r.id, r.stock]));
  return Response.json({ products: rows.map((p: any) => ({ ...p, image: imageSrc(p), reserved: res.get(p.id) || 0,
    free: freeOf(p, stockById, res, parts), parts: (parts.get(p.id) || []).map((x) => `${x.code}×${x.qty}`).join(", ") })) });
}

function clean(b: any) {
  const kind = ["sale", "bundle"].includes(b.kind) ? b.kind : "rent";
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
    if (d.kind === "bundle") {
      try { await saveParts(p.id, b.parts); } catch (e: any) { await sql`delete from products where id = ${p.id}`; return Response.json({ error: e.message }, { status: 400 }); }
    }
    revalidatePath("/", "layout");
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
    if (d.kind === "bundle") await saveParts(id, b.parts);
  } catch (e: any) {
    if (e.code === "23505") return Response.json({ error: "המק\"ט הזה כבר קיים" }, { status: 409 });
    if (e.message && !e.code) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

// Saves what a bundle contains, from text like "C1×35, B2×1" (x, * and × all work).
async function saveParts(bundleId: number, text: unknown) {
  const items = String(text || "").split(/[,\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const m = t.match(/^([A-Za-z0-9-]+)\s*[x×*]\s*(\d+)$/i) || t.match(/^([A-Za-z0-9-]+)$/);
    if (!m) throw new Error(`לא הבנתי את "${t}". כותבים למשל C1×35`);
    return { code: m[1].toUpperCase(), qty: Number(m[2] || 1) };
  });
  if (!items.length) throw new Error("לחבילה צריך לפחות פריט אחד");
  const codes = items.map((i) => i.code);
  const prods = await sql`select id, code, kind from products where code in ${sql(codes)}`;
  for (const i of items) {
    const p = prods.find((x) => x.code === i.code);
    if (!p) throw new Error(`אין מוצר עם מק"ט ${i.code}`);
    if (p.kind === "bundle") throw new Error(`${i.code} הוא חבילה. חבילה יכולה להכיל רק פריטים בודדים`);
  }
  await sql.begin(async (tx) => {
    await tx`delete from bundle_items where bundle_id = ${bundleId}`;
    for (const i of items) await tx`insert into bundle_items (bundle_id, product_id, qty) values (${bundleId}, ${prods.find((x) => x.code === i.code)!.id}, ${i.qty})
      on conflict (bundle_id, product_id) do update set qty = bundle_items.qty + excluded.qty`;
  });
}
