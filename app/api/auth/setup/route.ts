import { sql } from "@/lib/db";
import { getCustomer } from "@/lib/customer";
import { hashPassword, checkPasswordHash, passwordProblem, usernameProblem } from "@/lib/password";

export const dynamic = "force-dynamic";

// Choosing a username and password (first time), or changing them later (needs the current password).
export async function POST(req: Request) {
  const me = await getCustomer();
  if (!me) return Response.json({ error: "צריך להתחבר" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const [c] = await sql`select username, password_hash from customers where id = ${me.id}`;
  if (c.password_hash && !checkPasswordHash(String(b.current || ""), c.password_hash))
    return Response.json({ error: "הסיסמה הנוכחית לא נכונה" }, { status: 400 });
  const username = String(b.username ?? c.username ?? "").trim();
  const err = (username ? usernameProblem(username) : "") || (b.password ? passwordProblem(String(b.password)) : c.password_hash ? "" : "צריך לבחור סיסמה");
  if (err) return Response.json({ error: err }, { status: 400 });
  try {
    await sql`update customers set username = ${username || null}${b.password ? sql`, password_hash = ${hashPassword(String(b.password))}` : sql``} where id = ${me.id}`;
  } catch (e: any) {
    if (e.code === "23505") return Response.json({ error: "שם המשתמש הזה כבר תפוס. נסי אחר." }, { status: 409 });
    throw e;
  }
  return Response.json({ ok: true });
}
