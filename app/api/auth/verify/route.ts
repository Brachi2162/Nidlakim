import { sql, ready } from "@/lib/db";
import { hash, validEmail, customerByEmail, startSession } from "@/lib/customer";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase(), code = String(b.code || "").replace(/\D/g, "");
  if (!validEmail(email) || code.length !== 6) return Response.json({ error: "הקוד צריך להיות 6 ספרות" }, { status: 400 });
  await ready();
  const [c] = await sql`select id, code_hash, attempts from login_codes where email = ${email} and not used and expires_at > now() order by created_at desc limit 1`;
  if (!c) return Response.json({ error: "הקוד פג תוקף. בקשי קוד חדש." }, { status: 400 });
  if (c.attempts >= 5) return Response.json({ error: "יותר מדי ניסיונות. בקשי קוד חדש." }, { status: 429 });
  if (c.code_hash !== hash(email + ":" + code)) {
    await sql`update login_codes set attempts = attempts + 1 where id = ${c.id}`;
    return Response.json({ error: "הקוד שגוי" }, { status: 400 });
  }
  await sql`update login_codes set used = true where id = ${c.id}`;
  await startSession(await customerByEmail(email));
  return Response.json({ ok: true });
}
