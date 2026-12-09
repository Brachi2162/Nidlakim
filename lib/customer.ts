import crypto from "crypto";
import { cookies } from "next/headers";
import { sql, ready } from "./db";

// Customer sign-in: the cookie holds a random token, and only its hash is stored in the database.
const COOKIE = "cs";
const DAYS = 90;
export const hash = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export type Customer = { id: number; email: string; name: string; phone: string; institution: string; username: string | null; has_password: boolean };

export async function getCustomer(): Promise<Customer | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  await ready();
  const [c] = await sql`select c.id, c.email, c.name, c.phone, c.institution, c.username, c.password_hash is not null as has_password from sessions s join customers c on c.id = s.customer_id
    where s.token_hash = ${hash(t)} and s.expires_at > now()`;
  return (c as Customer) || null;
}

export async function startSession(customerId: number) {
  const t = crypto.randomBytes(32).toString("base64url");
  await sql`insert into sessions (token_hash, customer_id, expires_at) values (${hash(t)}, ${customerId}, now() + ${DAYS + " days"}::interval)`;
  await sql`delete from sessions where expires_at < now()`;
  (await cookies()).set(COOKIE, t, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await sql`delete from sessions where token_hash = ${hash(t)}`;
  c.delete(COOKIE);
}

export async function customerByEmail(email: string, extra: { name?: string; google_sub?: string } = {}) {
  const [c] = await sql`insert into customers (email, name, google_sub) values (${email}, ${extra.name || ""}, ${extra.google_sub || null})
    on conflict (email) do update set
      name = case when customers.name = '' then excluded.name else customers.name end,
      google_sub = coalesce(customers.google_sub, excluded.google_sub)
    returning id`;
  return c.id as number;
}

export const validEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length <= 120;
