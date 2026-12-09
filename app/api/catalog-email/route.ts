import { sql, ready, getSettings } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { validEmail } from "@/lib/customer";

export const dynamic = "force-dynamic";

// Sends the PDF catalog by email (attachment + download link). At most 3 a day per address, and 60 an hour in total.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  if (!validEmail(email)) return Response.json({ error: "כתובת המייל לא תקינה" }, { status: 400 });
  if (String(b.website || "")) return Response.json({ ok: true });
  await ready();
  const [{ mine, all }] = await sql`select count(*) filter (where contact = ${email} and created_at > now() - interval '1 day')::int as mine,
    count(*) filter (where created_at > now() - interval '1 hour')::int as "all" from contact_messages where kind = 'catalog'`;
  if (mine >= 3) return Response.json({ error: "כבר שלחנו את הקטלוג לכתובת הזו היום. כדאי לבדוק גם בתיקיית הספאם." }, { status: 429 });
  if (all >= 60) return Response.json({ error: "יש עומס כרגע. אפשר להוריד את הקטלוג ישירות מהעמוד." }, { status: 429 });
  const s = await getSettings();
  const site = process.env.URL || new URL(req.url).origin;
  const link = `${site}/nidlakim-catalog.pdf`;
  const ok = await sendMail(email, `הקטלוג של ${s.business_name} 🎀`,
    `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:520px;margin:auto;background:#0b1040;color:#fff;padding:28px;border-radius:16px;text-align:center">
      <h1 style="margin:0;color:#ff4fb8">${s.business_name}</h1><p style="color:#cfcaf7;margin:6px 0 18px">${s.tagline}</p>
      <p>מצורף קטלוג ומחירון ההשכרה. אפשר גם לפתוח אותו בקישור:</p>
      <p><a href="${link}" style="display:inline-block;background:#ff4fb8;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold">לקטלוג (PDF)</a></p>
      <p><a href="${site}/shop" style="color:#4fe3ff">להזמנה באתר ←</a></p>
      <p style="color:#a9a6d6;font-size:13px">${s.phone} · ${s.email}</p></div>`,
    { name: s.business_name, email: s.email }, [{ url: link, name: "נדלקים - קטלוג השכרה.pdf" }]);
  if (!ok) return Response.json({ error: "לא הצלחנו לשלוח מייל כרגע. אפשר להוריד את הקטלוג ישירות מהעמוד." }, { status: 503 });
  await sql`insert into contact_messages (kind, contact, text, handled) values ('catalog', ${email}, 'ביקשה את הקטלוג במייל', true)`;
  return Response.json({ ok: true });
}
