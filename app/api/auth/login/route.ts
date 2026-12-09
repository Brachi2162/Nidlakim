import { sql, ready } from "@/lib/db";
import { startSession } from "@/lib/customer";
import { checkPasswordHash } from "@/lib/password";

export const dynamic = "force-dynamic";

// Sign-in with username (or email) and password. 5 wrong tries lock the account for 15 minutes.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const login = String(b.login || "").trim().toLowerCase(), pw = String(b.password || "");
  if (!login || !pw) return Response.json({ error: "צריך שם משתמש וסיסמה" }, { status: 400 });
  await ready();
  const [c] = await sql`select id, password_hash, locked_until > now() as locked from customers
    where lower(username) = ${login} or email = ${login} limit 1`;
  if (c?.locked) return Response.json({ error: "יותר מדי ניסיונות שגויים. אפשר לנסות שוב בעוד 15 דקות, או להיכנס עם קוד במייל." }, { status: 429 });
  if (!c || !checkPasswordHash(pw, c.password_hash)) {
    if (c) await sql`update customers set
      locked_until = case when failed_logins + 1 >= 5 then now() + interval '15 minutes' else locked_until end,
      failed_logins = case when failed_logins + 1 >= 5 then 0 else failed_logins + 1 end where id = ${c.id}`;
    return Response.json({ error: "שם המשתמש או הסיסמה לא נכונים" }, { status: 401 });
  }
  await sql`update customers set failed_logins = 0, locked_until = null where id = ${c.id}`;
  await startSession(c.id);
  return Response.json({ ok: true });
}
