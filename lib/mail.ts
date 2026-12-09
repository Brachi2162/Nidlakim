import { payLabel } from "./pay";
// Sending email through Brevo (free up to 300 emails a day). Without a key, the order still goes through and the email is just skipped.
export async function sendMail(to: string, subject: string, html: string, from: { name: string; email: string }, attachment?: { url: string; name: string }[]) {
  const key = process.env.BREVO_API_KEY;
  if (!key || !to) { console.log("mail skipped:", subject, "→", to); return false; }
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: from.name, email: process.env.MAIL_FROM || from.email }, to: [{ email: to }], replyTo: { email: from.email }, subject, htmlContent: html, ...(attachment ? { attachment } : {}) }),
    });
    if (!r.ok) console.error("mail failed", r.status, await r.text());
    return r.ok;
  } catch (e) { console.error("mail error", e); return false; }
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
export const fmtDate = (d: string | Date) => { const x = typeof d === "string" ? new Date(d + "T12:00:00") : d; return x.toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "numeric", year: "numeric" }); };
export const money = (n: number | string) => `₪${Number(n).toLocaleString("he-IL", { maximumFractionDigits: 2 })}`;

export function orderEmail(o: any, items: any[], s: Record<string, string>, siteUrl: string, intro: string) {
  const rows = items.map((i) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(i.code)}</td><td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(i.name)}</td><td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td><td style="padding:6px 8px;border-bottom:1px solid #eee">${money(i.qty * Number(i.price))}</td></tr>`).join("");
  const link = `${siteUrl}/order/${o.token}`;
  const pay = o.paid || o.status === "cancelled" ? ""
    : o.payment_method === "bit" ? `<p style="background:#f3fbe6;border:1px solid #9bd14a;padding:10px 12px;border-radius:8px"><b>לתשלום בביט:</b> העבירי ${money(o.total)} בביט או בפייבוקס למספר <b dir="ltr">${esc(s.bit_phone || s.phone)}</b>, ובהערה כתבי "הזמנה ${o.id + 1000}".</p>`
    : o.payment_method === "card" && s.payment_link ? `<p><a href="${esc(s.payment_link)}" style="display:inline-block;background:#C6FF3D;color:#0D0F1F;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">לתשלום באשראי (${money(o.total)})</a></p>` : "";
  return `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
  <h2 style="margin:0 0 4px">${esc(s.business_name)}</h2><p style="margin:0 0 16px;color:#666">${esc(s.tagline)}</p>
  <p>${intro}</p>
  <p><b>הזמנה מס׳ ${o.id + 1000}</b><br>${esc(o.customer_name)}${o.institution ? " · " + esc(o.institution) : ""}<br>
  תאריך האירוע: ${fmtDate(o.event_date)}<br>
  ${o.pickup_method === "delivery" ? `משלוח לכתובת ${esc(o.address)} ב־${fmtDate(o.pickup_date)}` : `איסוף עצמי ב־${fmtDate(o.pickup_date)}`}${o.pickup_time ? `, ${esc(o.pickup_time)}` : ""}<br>
  החזרה עד: ${fmtDate(o.return_date)}</p>
  <table style="border-collapse:collapse;width:100%;font-size:14px"><tr style="background:#f4f4f4"><th style="padding:6px 8px;text-align:right">מק"ט</th><th style="padding:6px 8px;text-align:right">פריט</th><th style="padding:6px 8px">כמות</th><th style="padding:6px 8px;text-align:right">סה"כ</th></tr>${rows}</table>
  <p>${Number(o.delivery_fee) ? `משלוח: ${money(o.delivery_fee)}<br>` : ""}<b>לתשלום: ${money(o.total)}</b> · ${payLabel(o.payment_method)}${o.paid ? " (שולם)" : ""}<br>
  פיקדון: ${money(o.deposit)}, מוחזר אחרי בדיקת הפריטים</p>${pay}
  <p><a href="${link}">לצפייה בהזמנה ובטופס האחריות החתום</a></p>
  <p style="color:#666;font-size:13px">${esc(s.phone)} · ${esc(s.email)}</p></div>`;
}
