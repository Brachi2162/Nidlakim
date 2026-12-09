import { sql, ready } from "@/lib/db";
import { hash, validEmail, customerByEmail, startSession } from "@/lib/customer";
import { hashPassword, passwordProblem } from "@/lib/password";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase(), code = String(b.code || "").replace(/\D/g, "");
  if (!validEmail(email) || code.length !== 6) return Response.json({ error: "הקוד צריך להיות 6 ספרות" }, { status: 400 });
  // With a password: this is sign-up, or setting a new password after "forgot password".
  const pw = b.password ? String(b.password) : "";
  const pwErr = pw ? passwordProblem(pw) : "";
  if (pwErr) return Response.json({ error: pwErr }, { status: 400 });
  await ready();
  const [c] = await sql`select id, code_hash, attempts from login_codes where email = ${email} and not used and expires_at > now() order by created_at desc limit 1`;
  if (!c) return Response.json({ error: "הקוד פג תוקף. בקשי קוד חדש." }, { status: 400 });
  if (c.attempts >= 5) return Response.json({ error: "יותר מדי ניסיונות. בקשי קוד חדש." }, { status: 429 });
  if (c.code_hash !== hash(email + ":" + code)) {
    await sql`update login_codes set attempts = attempts + 1 where id = ${c.id}`;
    return Response.json({ error: "הקוד שגוי" }, { status: 400 });
  }
  await sql`update login_codes set used = true where id = ${c.id}`;
  const id = await customerByEmail(email);
  if (pw) await sql`update customers set password_hash = ${hashPassword(pw)}, failed_logins = 0, locked_until = null where id = ${id}`;
  await startSession(id);
  return Response.json({ ok: true });
}
