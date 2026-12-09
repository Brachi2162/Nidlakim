import { sql, ready } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return deny();
  await ready();
  const messages = await sql`select m.*, c.email as customer_email from contact_messages m left join customers c on c.id = m.customer_id order by m.handled, m.created_at desc limit 300`;
  return Response.json({ messages });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return deny();
  const b = await req.json();
  await sql`update contact_messages set handled = ${!!b.handled} where id = ${Number(b.id)}`;
  return Response.json({ ok: true });
}
