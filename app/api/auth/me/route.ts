import { sql } from "@/lib/db";
import { getCustomer, endSession } from "@/lib/customer";

export const dynamic = "force-dynamic";

export async function GET() {
  const c = await getCustomer().catch(() => null);
  return Response.json({ customer: c, google_client_id: process.env.GOOGLE_CLIENT_ID || null });
}

export async function PATCH(req: Request) {
  const c = await getCustomer();
  if (!c) return Response.json({ error: "צריך להתחבר" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const v = (k: string, n: number) => (typeof b[k] === "string" ? b[k].trim().slice(0, n) : (c as any)[k]);
  await sql`update customers set name = ${v("name", 100)}, phone = ${v("phone", 30)}, institution = ${v("institution", 120)} where id = ${c.id}`;
  return Response.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
