import { sql, ready, getSettings } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { payLabel } from "@/lib/pay";
import { fmtDate, money } from "@/lib/mail";
import ReceiptTools from "./tools";

export const dynamic = "force-dynamic";
export const metadata = { title: "קבלות · נדלקים!", robots: { index: false } };

// Printable receipts: one per order, each on its own page. Opened from the management area.
export default async function Receipts({ searchParams }: { searchParams: Promise<{ ids?: string; print?: string }> }) {
  if (!(await isAdmin())) return <main style={{ padding: 60, textAlign: "center" }}><h1>צריך להיכנס לניהול</h1><p><a href="/account">לכניסה</a></p></main>;
  const { ids = "", print } = await searchParams;
  const list = Array.from(new Set(ids.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))).slice(0, 500);
  await ready();
  const s = await getSettings();
  const orders = list.length ? await sql`select *, event_date::text, pickup_date::text, return_date::text, subtotal::float, delivery_fee::float, total::float, deposit::float
    from orders where id in ${sql(list)} order by id` : [];
  const items = orders.length ? await sql`select order_id, code, name, qty, price::float from order_items where order_id in ${sql(orders.map((o) => o.id))} order by code` : [];
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });

  return (
    <div className="receipts">
      <ReceiptTools count={orders.length} autoPrint={print === "1"} />
      {!orders.length && <p className="paper" style={{ textAlign: "center" }}>לא נמצאו הזמנות להדפסה.</p>}
      {orders.map((o) => {
        const its = items.filter((i) => i.order_id === o.id);
        const paid = !!o.paid;
        return (
          <section key={o.id} className="paper receipt">
            <header>
              <div>
                <div className="biz">{s.business_name}</div>
                <div className="sub">{s.tagline}</div>
                <div className="sub" dir="rtl">{[s.phone, s.email, s.area].filter(Boolean).join(" · ")}</div>
              </div>
              <div className="doc">
                <div className="title">{paid ? "קבלה" : "חשבון לתשלום"}</div>
                <div>מס׳ {o.id + 1000}</div>
                <div>תאריך: {fmtDate(today)}</div>
              </div>
            </header>
            <div className="who">
              <div><span>לכבוד</span><b>{o.customer_name}</b>{o.institution && <> · {o.institution}</>}</div>
              <div><span>טלפון</span><b dir="ltr">{o.phone}</b></div>
              <div><span>מייל</span><b>{o.email}</b></div>
              <div><span>האירוע</span><b>{fmtDate(o.event_date)}</b> · איסוף {fmtDate(o.pickup_date)} · החזרה {fmtDate(o.return_date)}</div>
            </div>
            <table>
              <thead><tr><th>מק״ט</th><th>פריט</th><th>כמות</th><th>מחיר ליחידה</th><th>סה״כ</th></tr></thead>
              <tbody>
                {its.map((i, n) => <tr key={n}><td>{i.code}</td><td>{i.name}</td><td>{i.qty}</td><td>{money(i.price)}</td><td>{money(i.qty * i.price)}</td></tr>)}
                {o.delivery_fee > 0 && <tr><td></td><td>משלוח</td><td>1</td><td>{money(o.delivery_fee)}</td><td>{money(o.delivery_fee)}</td></tr>}
              </tbody>
              <tfoot><tr><td colSpan={4}>סה״כ {paid ? "שולם" : "לתשלום"}</td><td>{money(o.total)}</td></tr></tfoot>
            </table>
            <div className="pay">
              <div>אמצעי תשלום: <b>{payLabel(o.payment_method)}</b></div>
              <div>סטטוס: <b>{paid ? "שולם במלואו" : "טרם שולם"}</b></div>
              {o.deposit > 0 && <div>פיקדון: {money(o.deposit)} (מוחזר אחרי בדיקת הציוד, אינו כלול בסכום)</div>}
            </div>
            <footer>
              <div>תודה שבחרת ב{s.business_name}{/[!.]$/.test(s.business_name || "") ? "" : "!"}</div>
              <div className="small">מסמך זה אינו חשבונית מס.</div>
            </footer>
          </section>
        );
      })}
    </div>
  );
}
