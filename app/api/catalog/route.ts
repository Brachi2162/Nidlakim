import { sql, ready, reservedMap, getSettings, imageSrc, fillTerms, bundleParts, freeOf } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await ready();
    const u = new URL(req.url);
    const from = u.searchParams.get("from"), to = u.searchParams.get("to");
    const valid = !!(from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to);
    const products = await sql`select id, code, name, description, category, unit, price::float, stock, kind, image_url,
      image is not null as has_image, extract(epoch from updated_at)::bigint::text as updated
      from products where active order by sort, id`;
    const res = valid ? await reservedMap(from!, to!) : new Map<number, number>();
    const parts = await bundleParts();
    const stockById = new Map<number, number>((await sql`select id, stock from products`).map((r: any) => [r.id, r.stock]));
    const none = new Map<number, number>();
    const s = await getSettings();
    return Response.json({
      settings: { business_name: s.business_name, tagline: s.tagline, phone: s.phone, email: s.email, deposit: +s.deposit, min_order: +s.min_order,
        delivery_enabled: s.delivery_enabled === "1", delivery_fee: +s.delivery_fee, pickup_address: s.pickup_address, pickup_hours: s.pickup_hours, area: s.area,
        terms: fillTerms(s), card_available: !!s.payment_link, bit_enabled: s.bit_enabled === "1", bit_phone: s.bit_phone || s.phone },
      products: products.map((p: any) => ({
        id: p.id, code: p.code, name: p.name, description: p.description, category: p.category, unit: p.unit, price: p.price, kind: p.kind,
        stock: freeOf(p, stockById, none, parts), image: imageSrc(p), available: valid ? freeOf(p, stockById, res, parts) : null,
        parts: p.kind === "bundle" ? (parts.get(p.id) || []).map((x) => ({ code: x.code, name: x.name, qty: x.qty })) : undefined,
      })),
    });
  } catch (e: any) {
    console.error(e);
    return Response.json({ error: "לא הצלחנו לטעון את הקטלוג. נסו שוב בעוד רגע." }, { status: 500 });
  }
}
