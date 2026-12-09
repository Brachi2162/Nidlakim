import { sql, ready, reservedMap, getSettings, bundleParts } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";
import { sendMail, orderEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { new: "חדשה", approved: "מאושרת", picked_up: "אצל הלקוחה", returned: "הוחזרה", cancelled: "בוטלה" };

export async function GET(req: Request) {
  if (!(await isAdmin())) return deny();
  await ready();
  const u = new URL(req.url);
  const id = Number(u.searchParams.get("id"));
  if (id) {
    const [o] = await sql`select *, event_date::text, pickup_date::text, return_date::text from orders where id = ${id}`;
    if (!o) return Response.json({ error: "לא נמצא" }, { status: 404 });
    const items = await sql`select i.*, i.price::float, p.stock, p.kind from order_items i join products p on p.id = i.product_id where order_id = ${id} order by i.code`;
    const events = await sql`select at, text from order_events where order_id = ${id} order by at desc`;
    const parts = await bundleParts();
    // For a bundle, shows exactly what to pack.
    const withParts = items.map((i: any) => ({ ...i, parts: i.kind === "bundle" ? (parts.get(i.product_id) || []).map((x) => `${x.name} ×${x.qty * i.qty}`).join(" · ") : "" }));
    return Response.json({ order: o, items: withParts, events });
  }
  const from = u.searchParams.get("from") || "1900-01-01", to = u.searchParams.get("to") || "2999-12-31";
  const orders = await sql`
    select o.id, o.token, o.created_at, o.status, o.customer_name, o.institution, o.phone, o.email,
      o.event_date::text, o.pickup_date::text, o.return_date::text, o.pickup_method, o.pickup_time, o.address,
      o.payment_method, o.paid, o.total::float, o.deposit::float, o.deposit_status,
      coalesce(json_agg(json_build_object('code', i.code, 'name', i.name, 'qty', i.qty) order by i.code) filter (where i.id is not null), '[]') as items
    from orders o left join order_items i on i.order_id = o.id
    where o.pickup_date <= ${to}::date and o.return_date >= ${from}::date
    group by o.id order by o.pickup_date, o.id`;
  return Response.json({ orders, statusNames: STATUS });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return deny();
  await ready();
  const b = await req.json();
  const id = Number(b.id);
  const [o] = await sql`select *, pickup_date::text as pd, return_date::text as rd from orders where id = ${id}`;
  if (!o) return Response.json({ error: "לא נמצא" }, { status: 404 });
  const log: string[] = [];
  if (b.status && STATUS[b.status] && b.status !== o.status) {
    // Bringing back a cancelled or returned order: check that the stock is still free.
    if (["cancelled", "returned"].includes(o.status) && ["new", "approved", "picked_up"].includes(b.status)) {
      const res = await reservedMap(o.pd, o.rd, sql, id);
      const items = await sql`select i.product_id, i.qty, i.name, p.stock from order_items i join products p on p.id = i.product_id where order_id = ${id}`;
      const short = items.filter((i) => i.qty > i.stock - (res.get(i.product_id) || 0)).map((i) => i.name);
      if (short.length) return Response.json({ error: "אין מספיק במלאי כדי להחזיר את ההזמנה: " + short.join(", ") }, { status: 409 });
    }
    await sql`update orders set status = ${b.status} where id = ${id}`;
    log.push(`סטטוס: ${STATUS[o.status]} ← ${STATUS[b.status]}`);
  }
  if (typeof b.paid === "boolean" && b.paid !== o.paid) {
    await sql`update orders set paid = ${b.paid}, paid_at = ${b.paid ? sql`now()` : null} where id = ${id}`;
    log.push(b.paid ? "סומן ששולם" : "בוטל סימון התשלום");
  }
  if (b.deposit_status && ["pending", "received", "returned", "kept"].includes(b.deposit_status) && b.deposit_status !== o.deposit_status) {
    await sql`update orders set deposit_status = ${b.deposit_status} where id = ${id}`;
    log.push({ pending: "פיקדון: טרם התקבל", received: "פיקדון התקבל", returned: "פיקדון הוחזר", kept: "פיקדון קוזז" }[b.deposit_status as string]!);
  }
  if (typeof b.admin_notes === "string" && b.admin_notes !== o.admin_notes) {
    await sql`update orders set admin_notes = ${b.admin_notes.slice(0, 2000)} where id = ${id}`;
    log.push("עודכנה הערה פנימית");
  }
  for (const t of log) await sql`insert into order_events (order_id, text) values (${id}, ${t})`;

  if (b.status === "approved" && o.status === "new" && b.notify !== false) {
    const s = await getSettings();
    const [fresh] = await sql`select *, event_date::text, pickup_date::text, return_date::text from orders where id = ${id}`;
    const items = await sql`select code, name, qty, price from order_items where order_id = ${id}`;
    const site = process.env.URL || new URL(req.url).origin;
    const ok = await sendMail(fresh.email, `ההזמנה שלך אושרה – ${s.business_name}`,
      orderEmail(fresh, items, s, site, `שלום ${fresh.customer_name}, ההזמנה אושרה! ${fresh.pickup_method === "self" && s.pickup_address ? `כתובת האיסוף: ${s.pickup_address}.` : ""}`),
      { name: s.business_name, email: s.email });
    await sql`insert into order_events (order_id, text) values (${id}, ${ok ? "נשלח ללקוחה מייל אישור" : "מייל האישור לא נשלח (אין הגדרת מייל)"})`;
  }
  return Response.json({ ok: true });
}
