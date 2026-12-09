import { sql } from "@/lib/db";
import { getCustomer } from "@/lib/customer";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getCustomer();
  if (!me) return Response.json({ error: "צריך להתחבר" }, { status: 401 });
  const orders = await sql`
    select o.id, o.token, o.created_at, o.status, o.event_date::text, o.pickup_date::text, o.return_date::text, o.total::float, o.paid, o.payment_method,
      coalesce(json_agg(json_build_object('name', i.name, 'qty', i.qty) order by i.id) filter (where i.id is not null), '[]') as items
    from orders o left join order_items i on i.order_id = o.id
    where o.customer_id = ${me.id} or lower(o.email) = ${me.email}
    group by o.id order by o.event_date desc, o.id desc limit 100`;
  return Response.json({ orders });
}
