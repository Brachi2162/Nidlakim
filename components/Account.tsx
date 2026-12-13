"use client";
import Icon from "@/components/Icon";
import { useCallback, useEffect, useState } from "react";
import { Login } from "./Store";
import { payLabel } from "@/lib/pay";
import { readJson, foreignReply } from "@/lib/readJson";

type Me = { id: number; email: string; name: string; phone: string; institution: string; username: string | null; has_password: boolean };
type O = { id: number; token: string; status: string; event_date: string; pickup_date: string; return_date: string; total: number; paid: boolean; payment_method: string; items: { name: string; qty: number }[] };

const ST: Record<string, [string, string]> = { new: ["ממתינה לאישור", "#ffc83d"], approved: ["מאושרת", "#7cf0b0"], picked_up: ["הציוד אצלך", "#4fe3ff"], returned: ["הוחזרה", "#a9a6d6"], cancelled: ["בוטלה", "#ff6b7a"] };
const he = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "numeric", year: "2-digit" });

async function call(url: string, method: string, body?: any) {
  const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const d = await readJson(r);
  if (!r.ok) throw new Error(d.error || "שגיאה");
  return d;
}

export default function Account() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [googleId, setGoogleId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const load = useCallback(() => fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.customer); window.dispatchEvent(new Event("auth")); setGoogleId(d.google_client_id); if (!d.customer) setLogin(true); }), []);
  useEffect(() => { load(); }, [load]);

  if (me === undefined) return <p className="wrap mut" style={{ paddingTop: 30 }}>טוען…</p>;
  if (!me) return (
    <div className="wrap" style={{ paddingTop: 30, maxWidth: 640 }}>
      <div className="card" style={{ padding: 28, textAlign: "center" }}>
        <div className="bigicon"><Icon name="user" size={30} /></div>
        <h2 style={{ margin: "6px 0 4px" }}>האזור האישי</h2>
        <p className="mut" style={{ margin: "0 0 16px" }}>כאן רואים את ההזמנות הקודמות, והפרטים שלך נשמרים להזמנה הבאה.</p>
        <button className="btn pri" onClick={() => setLogin(true)}>כניסה / הרשמה</button>
      </div>
      {login && <Login googleId={googleId} onClose={() => setLogin(false)} onIn={() => { setLogin(false); load(); window.dispatchEvent(new Event("cart")); }} />}
    </div>
  );
  const needSetup = !me.has_password;
  return (
    <div className="wrap" style={{ paddingTop: 30, display: "grid", gap: 22 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0, fontSize: 30 }}>שלום{me.name ? ` ${me.name}` : ""}</h2>
        <button className="btn sm" onClick={async () => { await call("/api/auth/me", "DELETE"); location.href = "/"; }}>יציאה</button>
      </div>
      {needSetup ? <Setup me={me} onDone={load} /> : <>
        <Orders />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 22 }}>
          <Profile me={me} onSaved={load} />
          <Security me={me} onSaved={load} />
        </div>
      </>}
    </div>
  );
}

function Setup({ me, onDone }: { me: Me; onDone: () => void }) {
  const [u, setU] = useState(me.username || ""), [p1, setP1] = useState(""), [p2, setP2] = useState("");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  return (
    <form className="card" style={{ padding: 26, maxWidth: 560, display: "grid", gap: 12, borderColor: "var(--acc)" }}
      onSubmit={async (e) => { e.preventDefault(); setErr(""); if (p1 !== p2) return setErr("הסיסמאות לא זהות"); setBusy(true);
        try { await call("/api/auth/setup", "POST", { username: u, password: p1 }); onDone(); } catch (x: any) { setErr(x.message); } setBusy(false); }}>
      <h3 style={{ margin: 0, fontSize: 24 }}>עוד צעד אחד: בחרי סיסמה</h3>
      <p className="mut" style={{ margin: 0 }}>מהפעם הבאה תיכנסי עם המייל והסיסמה. שם משתמש הוא לא חובה.</p>
      <label className="f">שם משתמש (לא חובה)<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" dir="ltr" style={{ textAlign: "right" }} /></label>
      <label className="f">סיסמה (לפחות 8 תווים, אותיות וספרות)<input type="password" value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" /></label>
      <label className="f">הסיסמה שוב<input type="password" value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" /></label>
      {err && <p className="err" style={{ margin: 0 }} role="alert">{err}</p>}
      <button className="btn pri" disabled={busy || !p1}>{busy ? "שומרת…" : "שמירה והמשך"}</button>
    </form>
  );
}

function Orders() {
  const [orders, setOrders] = useState<O[] | null>(null);
  useEffect(() => { call("/api/account/orders", "GET").then((d) => setOrders(d.orders)).catch(() => setOrders([])); }, []);
  return (
    <section className="card" style={{ padding: 22 }}>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 24 }}>ההזמנות שלי</h3>
        <a className="btn pri sm" href="/shop">+ הזמנה חדשה</a>
      </div>
      {!orders ? <p className="mut">טוען…</p> : !orders.length ? <p className="mut" style={{ margin: 0 }}>עוד אין הזמנות. כשתזמיני, הן יופיעו כאן.</p> : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>הזמנה</th><th>אירוע</th><th>מה הוזמן</th><th>סכום</th><th>סטטוס</th><th></th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td><b>#{o.id + 1000}</b></td>
                <td>{he(o.event_date)}<div className="mut" style={{ fontSize: 12 }}>איסוף {he(o.pickup_date)} · החזרה {he(o.return_date)}</div></td>
                <td style={{ fontSize: 14 }}>{o.items.map((i) => `${i.name} ×${i.qty}`).join(" · ")}</td>
                <td>₪{o.total}<div className="mut" style={{ fontSize: 12 }}>{o.paid ? "✓ שולם" : payLabel(o.payment_method)}</div></td>
                <td><span className="chip" style={{ color: ST[o.status]?.[1], background: "transparent", border: `1px solid ${ST[o.status]?.[1]}` }}>{ST[o.status]?.[0] || o.status}</span></td>
                <td><a className="btn sm" href={`/order/${o.token}`}>פרטים</a></td>
              </tr>))}
            </tbody>
          </table>
        </div>)}
    </section>
  );
}

function Profile({ me, onSaved }: { me: Me; onSaved: () => void }) {
  const [f, setF] = useState({ name: me.name, phone: me.phone, institution: me.institution }), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  return (
    <form className="card" style={{ padding: 22, display: "grid", gap: 12 }} onSubmit={async (e) => { e.preventDefault(); setMsg(""); setErr("");
      try { await call("/api/auth/me", "PATCH", f); setMsg("נשמר. הפרטים יתמלאו לבד בהזמנה הבאה."); onSaved(); } catch (x: any) { setErr(x.message); } }}>
      <h3 style={{ margin: 0, fontSize: 22 }}>הפרטים שלי</h3>
      <label className="f">שם מלא<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
      <label className="f">טלפון<input type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" dir="ltr" style={{ textAlign: "right" }} /></label>
      <label className="f">מוסד / בית ספר<input value={f.institution} onChange={(e) => setF({ ...f, institution: e.target.value })} /></label>
      <label className="f">מייל<input value={me.email} disabled dir="ltr" style={{ textAlign: "right", background: "var(--panel2)" }} /></label>
      {msg && <p className="ok" style={{ margin: 0 }}>{msg}</p>}{err && <p className="err" style={{ margin: 0 }}>{err}</p>}
      <button className="btn dark">שמירה</button>
    </form>
  );
}

function Security({ me, onSaved }: { me: Me; onSaved: () => void }) {
  const [u, setU] = useState(me.username || ""), [cur, setCur] = useState(""), [p1, setP1] = useState(""), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  return (
    <form className="card" style={{ padding: 22, display: "grid", gap: 12, alignContent: "start" }} onSubmit={async (e) => { e.preventDefault(); setMsg(""); setErr("");
      try { await call("/api/auth/setup", "POST", { username: u, current: cur, password: p1 || undefined }); setMsg("נשמר"); setCur(""); setP1(""); onSaved(); } catch (x: any) { setErr(x.message); } }}>
      <h3 style={{ margin: 0, fontSize: 22 }}>סיסמה ושם משתמש</h3>
      <p className="mut" style={{ margin: 0, fontSize: 14 }}>נכנסים עם <b dir="ltr">{me.email}</b>{me.username ? <> או עם <b dir="ltr">{me.username}</b></> : null}.</p>
      <label className="f">שם משתמש (לא חובה)<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" dir="ltr" style={{ textAlign: "right" }} /></label>
      <label className="f">סיסמה חדשה (להשאיר ריק אם לא משנים)<input type="password" value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" /></label>
      <label className="f">הסיסמה הנוכחית (חובה כדי לשמור)<input type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></label>
      {msg && <p className="ok" style={{ margin: 0 }}>{msg}</p>}{err && <p className="err" style={{ margin: 0 }}>{err}</p>}
      <button className="btn dark" disabled={!cur}>שמירה</button>
    </form>
  );
}
