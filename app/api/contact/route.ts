import { sql, ready, getSettings, adminEmails } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { sendMail } from "@/lib/mail";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

// A general message or an idea for something new to rent. Saved for management and emailed to the business.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const kind = b.kind === "idea" ? "idea" : "message";
  const text = String(b.text || "").trim().slice(0, 3000), name = String(b.name || "").trim().slice(0, 100), contact = String(b.contact || "").trim().slice(0, 120);
  if (text.length < 3) return Response.json({ error: "כתבי כמה מילים" }, { status: 400 });
  if (kind === "message" && !contact) return Response.json({ error: "השאירי טלפון או מייל כדי שנוכל לחזור אלייך" }, { status: 400 });
  if (String(b.website || "")) return Response.json({ ok: true }); // a hidden field only bots fill in
  await ready();
  const [{ n }] = await sql`select count(*)::int as n from contact_messages where created_at > now() - interval '10 minutes'`;
  if (n > 30) return Response.json({ error: "נשלחו הרבה הודעות ברגעים האחרונים. נסי שוב בעוד כמה דקות." }, { status: 429 });
  const me = await getCustomer().catch(() => null);
  await sql`insert into contact_messages (kind, name, contact, text, customer_id) values (${kind}, ${name}, ${contact}, ${text}, ${me?.id ?? null})`;
  const s = await getSettings();
  for (const to of adminEmails(s)) await sendMail(to, `${kind === "idea" ? "💡 רעיון חדש" : "✉️ הודעה חדשה"} מהאתר${name ? ` – ${name}` : ""}`,
    `<div dir="rtl" style="font-family:Arial,sans-serif"><p><b>${kind === "idea" ? "רעיון להשכרה" : "הודעה"}</b> מ${esc(name || "אנונימית")}${contact ? ` (${esc(contact)})` : ""}:</p>
     <p style="white-space:pre-wrap;background:#f5f3fb;padding:12px;border-radius:8px">${esc(text)}</p></div>`, { name: s.business_name, email: s.email });
  return Response.json({ ok: true });
}
