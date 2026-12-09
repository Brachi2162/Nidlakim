import { cookies } from "next/headers";
import crypto from "crypto";
import { getCustomer } from "./customer";
import { getSettings, adminEmails } from "./db";

const secret = () => process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || "dev";
export const adminToken = () => crypto.createHmac("sha256", secret()).update("admin:" + (process.env.ADMIN_PASSWORD || "")).digest("hex");

// Management access: a team member signed in to her customer account (email verified by code or Google),
// or the backup management password.
export async function isAdmin() {
  const me = await getCustomer().catch(() => null);
  if (me && adminEmails(await getSettings()).includes(me.email.toLowerCase())) return true;
  const c = (await cookies()).get("adm")?.value;
  if (!c || !process.env.ADMIN_PASSWORD) return false;
  const a = Buffer.from(c), b = Buffer.from(adminToken());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function checkPassword(p: string) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real) return false;
  const a = crypto.createHash("sha256").update(p).digest(), b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export const deny = () => Response.json({ error: "צריך להיכנס מחדש" }, { status: 401 });
