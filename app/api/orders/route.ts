import crypto from "crypto";
import { sql, ready, reservedMap, getSettings, fillTerms, bundleParts, adminEmails } from "@/lib/db";
import { sendMail, orderEmail } from "@/lib/mail";
import { getCustomer } from "@/lib/customer";

export const dynamic = "force-dynamic";

const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const str = (s: unknown, max = 300) => String(s ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  let b: any;
  try { b = await req.json(); } catch { return bad("בקשה לא תקינה"); }
  try {
    await ready();
    const s = await getSettings();
    const name = str(b.customer_name, 100), phone = str(b.phone, 30), email = str(b.email, 120).toLowerCase();
    if (!name) return bad("חסר שם");
    if (!/^[0-9+\-\s]{9,15}$/.test(phone)) return bad("מספר הטלפון לא תקין");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad("כתובת המייל לא תקינה");
    if (!isDate(b.event_date) || !isDate(b.pickup_date) || !isDate(b.return_date)) return bad("חסרים תאריכים");
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
    if (b.pickup_date < today) return bad("תאריך האיסוף כבר עבר");
    if (!(b.pickup_date <= b.event_date && b.event_date <= b.return_date)) return bad("האיסוף צריך להיות לפני האירוע או בו ביום, וההחזרה ביום האירוע או אחריו");
    const method = b.pickup_method === "delivery" && s.delivery_enabled === "1" ? "delivery" : "self";
    const address = str(b.address, 200);
    if (method === "delivery" && !address) return bad("חסרה כתובת למשלוח");
    const payment = b.payment_method === "bit" && s.bit_enabled === "1" ? "bit" : b.payment_method === "card" && s.payment_link ? "card" : "on_pickup";
    const signature = String(b.signature || "");
    if (!signature.startsWith("data:image/png;base64,") || signature.length > 400_000) return bad("חסרה חתימה");
    if (!b.agree || !str(b.signed_name)) return bad("צריך לאשר את תנאי האחריות ולכתוב שם מלא");
    const want = new Map<number, number>();
    for (const it of Array.isArray(b.items) ? b.items : []) {
      const id = Number(it.id), q = Math.floor(Number(it.qty));
      if (id > 0 && q > 0) want.set(id, (want.get(id) || 0) + q);
    }
    if (!want.size) return bad("הסל ריק");

    const me = await getCustomer().catch(() => null);
    const token = crypto.randomBytes(16).toString("base64url");
    // One transaction that locks the ordered products, so two customers can't take the last unit at the same moment.
    const result = await sql.begin(async (tx) => {
      const ids = [...want.keys()].sort((a, c) => a - c);
      const prods = await tx`select id, code, name, price::float, stock, kind, active from products where id in ${tx(ids)} order by id`;
      if (prods.length !== ids.length || prods.some((p) => !p.active)) return { error: "אחד הפריטים כבר לא זמין בקטלוג. רענני את העמוד." };
      // What the order actually takes from stock: single items, plus every part of every bundle.
      const parts = await bundleParts(tx);
      const need = new Map<number, number>();
      for (const p of prods) {
        if (p.kind === "bundle") for (const x of parts.get(p.id) || []) need.set(x.product_id, (need.get(x.product_id) || 0) + x.qty * want.get(p.id)!);
        else need.set(p.id, (need.get(p.id) || 0) + want.get(p.id)!);
      }
      const baseIds = [...need.keys()].sort((a, c) => a - c);
      // Locks the stock items, so two customers can't take the last unit at the same moment.
      const base = await tx`select id, name, stock from products where id in ${tx(baseIds)} order by id for update`;
      const res = await reservedMap(b.pickup_date, b.return_date, tx);
      const short: string[] = [];
      for (const p of base) {
        const free = p.stock - (res.get(p.id) || 0);
        if (need.get(p.id)! > free) short.push(`${p.name}: צריך ${need.get(p.id)}, פנויים ${Math.max(0, free)}`);
      }
      if (short.length) return { error: "אין מספיק במלאי לתאריכים האלה. " + short.join(" · "), short: true };
      const subtotal = prods.reduce((t, p) => t + p.price * want.get(p.id)!, 0);
      if (subtotal < +s.min_order) return { error: `מינימום הזמנה ₪${s.min_order}` };
      const fee = method === "delivery" ? +s.delivery_fee : 0;
      const total = Math.round((subtotal + fee) * 100) / 100;
      const [o] = await tx`insert into orders (token, customer_name, institution, phone, email, event_date, pickup_date, return_date,
          pickup_method, pickup_time, address, notes, payment_method, subtotal, delivery_fee, total, deposit, signature, signed_name, terms_text, signed_at, customer_id)
        values (${token}, ${name}, ${str(b.institution, 120)}, ${phone}, ${email}, ${b.event_date}, ${b.pickup_date}, ${b.return_date},
          ${method}, ${str(b.pickup_time, 60)}, ${address}, ${str(b.notes, 1000)}, ${payment}, ${subtotal}, ${fee}, ${total}, ${+s.deposit},
          ${signature}, ${str(b.signed_name, 100)}, ${fillTerms(s)}, now(), ${me?.id ?? null}) returning *, event_date::text, pickup_date::text, return_date::text`;
      for (const p of prods)
        await tx`insert into order_items (order_id, product_id, code, name, qty, price) values (${o.id}, ${p.id}, ${p.code}, ${p.name}, ${want.get(p.id)!}, ${p.price})`;
      await tx`insert into order_events (order_id, text) values (${o.id}, 'ההזמנה התקבלה באתר וטופס האחריות נחתם')`;
      return { order: o, items: prods.map((p) => ({ code: p.code, name: p.name, qty: want.get(p.id)!, price: p.price })) };
    });
    if ("error" in result) return Response.json(result, { status: 409 });
    // Saves the customer's details for her next order.
    if (me) await sql`update customers set name = ${name}, phone = ${phone}, institution = ${str(b.institution, 120)} where id = ${me.id}`;

    const site = process.env.URL || new URL(req.url).origin;
    const from = { name: s.business_name, email: s.email };
    const { order, items } = result;
    await Promise.all([
      sendMail(order.email, `קיבלנו את ההזמנה שלך – ${s.business_name}`, orderEmail(order, items, s, site, `שלום ${order.customer_name}, ההזמנה התקבלה. נאשר אותה בהקדם.`), from),
      ...adminEmails(s).map((to) => sendMail(to, `הזמנה חדשה מס׳ ${order.id + 1000} – ${order.customer_name}`, orderEmail(order, items, s, site, `הזמנה חדשה התקבלה באתר. לניהול: ${site}/admin`), from)),
    ]);
    return Response.json({ token });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "משהו השתבש בשמירת ההזמנה. נסי שוב, ואם זה חוזר התקשרי אלינו." }, { status: 500 });
  }
}

const bad = (m: string) => Response.json({ error: m }, { status: 400 });
