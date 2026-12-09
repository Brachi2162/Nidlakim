import crypto from "crypto";
import { sql, ready, getSettings } from "@/lib/db";
import { hash, validEmail } from "@/lib/customer";
import { sendMail } from "@/lib/mail";

export const dynamic = "force-dynamic";

// Sends a 6-digit code to the email. Limits: one code a minute and 5 an hour per address, valid for 10 minutes.
export async function POST(req: Request) {
  const { email: raw } = await req.json().catch(() => ({}));
  const email = String(raw || "").trim().toLowerCase();
  if (!validEmail(email)) return Response.json({ error: "כתובת המייל לא תקינה" }, { status: 400 });
  await ready();
  const [r] = await sql`select count(*)::int as hour, coalesce(max(created_at) > now() - interval '60 seconds', false) as recent
    from login_codes where email = ${email} and created_at > now() - interval '1 hour'`;
  if (r.recent) return Response.json({ error: "כבר שלחנו קוד. אפשר לבקש קוד חדש בעוד דקה." }, { status: 429 });
  if (r.hour >= 5) return Response.json({ error: "ביקשת יותר מדי קודים. נסי שוב בעוד שעה." }, { status: 429 });
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await sql`insert into login_codes (email, code_hash, expires_at) values (${email}, ${hash(email + ":" + code)}, now() + interval '10 minutes')`;
  await sql`delete from login_codes where created_at < now() - interval '1 day'`;
  const s = await getSettings();
  const ok = await sendMail(email, `קוד הכניסה שלך: ${code}`,
    `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;text-align:center;color:#222">
      <h2 style="margin:0">${s.business_name}</h2><p>קוד הכניסה שלך לאתר:</p>
      <div style="font-size:34px;letter-spacing:8px;font-weight:bold;background:#0D0F1F;color:#C6FF3D;padding:14px;border-radius:12px">${code}</div>
      <p style="color:#666">הקוד תקף ל־10 דקות. אם לא ביקשת אותו, אפשר להתעלם מהמייל.</p></div>`,
    { name: s.business_name, email: s.email });
  if (!ok && process.env.DEV_LOGIN_CODES === "1") { console.log("DEV login code for", email, code); return Response.json({ ok: true }); }
  if (!ok) return Response.json({ error: "לא הצלחנו לשלוח מייל כרגע. נסי שוב מאוחר יותר." }, { status: 503 });
  return Response.json({ ok: true });
}
