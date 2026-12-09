import { sql, ready, getSettings } from "@/lib/db";
import { fmtDate, money } from "@/lib/mail";
import { notFound } from "next/navigation";
import { payLabel } from "@/lib/pay";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

const STATUS: Record<string, [string, string]> = {
  new: ["התקבלה, ממתינה לאישור", "var(--warn)"], approved: ["מאושרת", "var(--acc)"], picked_up: ["הציוד אצלך", "var(--cyan)"],
  returned: ["הוחזרה, תודה!", "var(--acc)"], cancelled: ["בוטלה", "var(--bad)"],
};

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await ready();
  const [o] = await sql`select *, event_date::text, pickup_date::text, return_date::text from orders where token = ${token}`;
  if (!o) notFound();
  const items = await sql`select code, name, qty, price::float from order_items where order_id = ${o.id} order by code`;
  const s = await getSettings();
  const [label, color] = STATUS[o.status] || [o.status, "var(--mut)"];
  const payNow = !o.paid && o.status !== "cancelled" && (o.payment_method === "bit" || o.payment_method === "card");
  const bitPhone = s.bit_phone || s.phone;

  return (
    <main className="wrap" style={{ maxWidth: 820, padding: "32px 16px 60px" }}>
      <a href="/" className="noprint" style={{ textDecoration: "none" }}>← חזרה לקטלוג</a>
      <div className="card" style={{ padding: "24px clamp(16px, 4vw, 32px)", marginTop: 14, display: "flex", flexDirection: "column", gap: 20 }}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="disp" style={{ color: "var(--acc)", fontSize: 26 }}>{s.business_name}</div>
            <h1 style={{ margin: "4px 0 0", fontSize: 32 }}>הזמנה מס׳ {o.id + 1000}</h1>
          </div>
          <span style={{ padding: "6px 14px", borderRadius: 999, border: `1px solid ${color}`, color, fontWeight: 700 }}>{label}</span>
        </div>
        {o.status === "new" && <p className="ok" style={{ margin: 0 }}>תודה {o.customer_name}! ההזמנה נשמרה והציוד שמור לך. שלחנו את הפרטים ל־{o.email}, ונאשר בהקדם.</p>}

        {payNow && (
          <div className="card" style={{ padding: 16, borderColor: "var(--acc)" }}>
            <b>{payLabel(o.payment_method)}: {money(o.total)}</b>
            {o.payment_method === "bit"
              ? <div style={{ marginTop: 8 }}>מעבירים בביט או בפייבוקס למספר <b dir="ltr" style={{ fontSize: 20, color: "var(--acc)" }}>{bitPhone}</b>
                  <div className="mut" style={{ fontSize: 14, marginTop: 4 }}>בהערה להעברה כתבי &quot;הזמנה {o.id + 1000}&quot;. נסמן שהתשלום התקבל ונעדכן אותך.</div></div>
              : s.payment_link
              ? <div style={{ marginTop: 10 }}><a className="btn pri" href={s.payment_link} target="_blank" rel="noopener">לדף התשלום המאובטח</a>
                  <div className="mut" style={{ fontSize: 13, marginTop: 6 }}>בדף התשלום כתבי את מספר ההזמנה {o.id + 1000}.</div></div>
              : <div className="mut" style={{ marginTop: 6 }}>נשלח אלייך קישור לתשלום מאובטח בהקדם.</div>}
          </div>
        )}

        <section className="grid2">
          <div><div className="mut" style={{ fontSize: 13 }}>שם</div>{o.customer_name}{o.institution && ` · ${o.institution}`}<br /><span dir="ltr">{o.phone}</span></div>
          <div><div className="mut" style={{ fontSize: 13 }}>אירוע</div>{fmtDate(o.event_date)}</div>
          <div><div className="mut" style={{ fontSize: 13 }}>{o.pickup_method === "delivery" ? "משלוח" : "איסוף עצמי"}</div>
            {fmtDate(o.pickup_date)}{o.pickup_time && `, ${o.pickup_time}`}<br />
            {o.pickup_method === "delivery" ? o.address : (o.status !== "new" && s.pickup_address) ? s.pickup_address : ""}</div>
          <div><div className="mut" style={{ fontSize: 13 }}>החזרה עד</div>{fmtDate(o.return_date)}</div>
        </section>

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>מק״ט</th><th>פריט</th><th>כמות</th><th>סה״כ</th></tr></thead>
            <tbody>
              {items.map((i) => <tr key={i.code}><td>{i.code}</td><td>{i.name}</td><td>{i.qty}</td><td>{money(i.qty * i.price)}</td></tr>)}
              {Number(o.delivery_fee) > 0 && <tr><td></td><td>משלוח</td><td></td><td>{money(o.delivery_fee)}</td></tr>}
              <tr><td></td><td><b>לתשלום</b></td><td></td><td><b>{money(o.total)}</b></td></tr>
            </tbody>
          </table>
        </div>
        <p style={{ margin: 0 }}>
          {payLabel(o.payment_method)} · {o.paid ? <b style={{ color: "var(--acc)" }}>שולם</b> : "טרם שולם"}<br />
          <span className="mut">פיקדון {money(o.deposit)}, משולם באיסוף ומוחזר אחרי בדיקת הציוד.</span>
        </p>
        {o.notes && <p style={{ margin: 0 }}><span className="mut">הערות: </span>{o.notes}</p>}

        <section style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>טופס האחריות שנחתם</h2>
          <div style={{ whiteSpace: "pre-wrap", fontSize: 14, color: "var(--soft)" }}>{o.terms_text}</div>
          <div className="row" style={{ marginTop: 12, alignItems: "flex-end" }}>
            <img src={o.signature} alt="חתימה" style={{ width: 220, background: "#F4F5FB", borderRadius: 8 }} />
            <div>{o.signed_name}<br /><span className="mut" style={{ fontSize: 13 }}>נחתם ב־{new Date(o.signed_at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}</span></div>
          </div>
        </section>
        <div className="row noprint"><PrintButton /><span className="mut" style={{ fontSize: 14 }}>שאלות? {s.phone} · {s.email}</span></div>
      </div>
    </main>
  );
}
