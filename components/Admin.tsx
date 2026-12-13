"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Thumb } from "./Store";
import { payLabel } from "@/lib/pay";
import { readJson, foreignReply } from "@/lib/readJson";

type O = { id: number; token: string; created_at: string; status: string; customer_name: string; institution: string; phone: string; email: string;
  event_date: string; pickup_date: string; return_date: string; pickup_method: string; pickup_time: string; address: string;
  payment_method: string; paid: boolean; total: number; deposit: number; deposit_status: string; items: { code: string; name: string; qty: number }[] };

const money = (n: number) => "₪" + Number(n).toLocaleString("he-IL", { maximumFractionDigits: 2 });
const iso = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
const he = (s: string, o: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "numeric" }) => new Date(s + "T12:00:00").toLocaleDateString("he-IL", o);
const ST: Record<string, [string, string]> = {
  new: ["חדשה", "var(--warn)"], approved: ["מאושרת", "var(--acc)"], picked_up: ["אצל הלקוחה", "var(--cyan)"], returned: ["הוחזרה", "var(--mut)"], cancelled: ["בוטלה", "var(--bad)"],
};
const Badge = ({ s }: { s: string }) => <span className="chip" style={{ color: ST[s]?.[1], border: `1px solid ${ST[s]?.[1]}` }}>{ST[s]?.[0] || s}</span>;
const wa = (phone: string) => "https://wa.me/972" + phone.replace(/\D/g, "").replace(/^0/, "");

async function api(path: string, init?: RequestInit) {
  const r = await fetch(path, { ...init, headers: { "content-type": "application/json", ...(init?.headers || {}) } });
  const d = await readJson(r);
  if (r.status === 401) throw Object.assign(new Error("auth"), { auth: true });
  if (!r.ok) throw new Error(d.error || "שגיאה");
  return d;
}

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"cal" | "orders" | "products" | "messages" | "settings">("cal");
  const [open, setOpen] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const onAuth = useCallback((e: any) => { if (e?.auth) setAuthed(false); }, []);

  useEffect(() => { api("/api/admin/settings").then(() => setAuthed(true)).catch(() => setAuthed(false)); }, []);
  useEffect(() => { if (!authed) return; const t = setInterval(refresh, 30_000); return () => clearInterval(t); }, [authed, refresh]);

  if (authed === null) return <p className="wrap mut" style={{ paddingTop: 40 }}>טוען…</p>;
  if (!authed) return <Login onIn={() => setAuthed(true)} />;

  return (
    <div>
      <header style={{ borderBottom: "1px solid var(--line)", background: "var(--panel)" }}>
        <div className="wrap row" style={{ justifyContent: "space-between", padding: "12px 20px" }}>
          <div className="row" style={{ gap: 10 }}><span className="disp" style={{ color: "var(--acc)", fontSize: 24 }}>נדלקים!</span><span className="mut">ניהול</span></div>
          <nav className="row" style={{ gap: 6 }} aria-label="אזורים">
            {([["cal", "יומן"], ["orders", "הזמנות"], ["products", "מוצרים ומלאי"], ["messages", "הודעות ורעיונות"], ["settings", "הגדרות"]] as const).map(([k, l]) => (
              <button key={k} className="btn sm" aria-pressed={tab === k} onClick={() => setTab(k)}
                style={tab === k ? { background: "var(--navy)", color: "#fff", borderColor: "var(--navy)" } : {}}>{l}</button>))}
            <a className="btn sm" href="/" target="_blank">לאתר ↗</a>
            <button className="btn sm" onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); setAuthed(false); }}>יציאה</button>
          </nav>
        </div>
      </header>
      <main className="wrap" style={{ padding: "20px 20px 60px" }}>
        {tab === "cal" && <Calendar tick={tick} onOpen={setOpen} onAuth={onAuth} />}
        {tab === "orders" && <Orders tick={tick} onOpen={setOpen} onAuth={onAuth} />}
        {tab === "products" && <Products onAuth={onAuth} />}
        {tab === "messages" && <Messages onAuth={onAuth} />}
        {tab === "settings" && <Settings onAuth={onAuth} />}
      </main>
      {open && <OrderDrawer id={open} onClose={() => setOpen(null)} onChanged={refresh} onAuth={onAuth} />}
    </div>
  );
}

function Login({ onIn }: { onIn: () => void }) {
  const [p, setP] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  return (
    <main className="wrap" style={{ maxWidth: 420, paddingTop: 70 }}>
      <form className="card" style={{ padding: 26, display: "flex", flexDirection: "column", gap: 14 }}
        onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); try { await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: p }) }); onIn(); } catch (x: any) { setErr(x.message); } setBusy(false); }}>
        <h1 style={{ margin: 0, fontSize: 30, color: "var(--acc)" }}>נדלקים! · ניהול</h1>
        <p style={{ margin: 0 }}>צוות נדלקים נכנס דרך <a href="/account">האזור האישי</a> (קוד במייל או Google), ואז הניהול נפתח לבד.</p>
        <a className="btn pri" href="/account">כניסה דרך האזור האישי</a>
        <p className="mut" style={{ margin: "6px 0 0", fontSize: 14 }}>או עם סיסמת הגיבוי:</p>
        <label className="f">סיסמה<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoFocus autoComplete="current-password" /></label>
        {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
        <button className="btn pri" disabled={busy || !p}>כניסה</button>
      </form>
    </main>
  );
}

function useOrders(from: string, to: string, tick: number, onAuth: (e: any) => void) {
  const [orders, setOrders] = useState<O[]>([]), [err, setErr] = useState("");
  useEffect(() => {
    api(`/api/admin/orders?from=${from}&to=${to}`).then((d) => { setOrders(d.orders); setErr(""); }).catch((e) => { onAuth(e); setErr(e.message); });
  }, [from, to, tick, onAuth]);
  return { orders, err };
}

function OrderLine({ o, kind, onOpen }: { o: O; kind?: "out" | "in" | "late"; onOpen: (id: number) => void }) {
  const icon = kind === "out" ? "⬆ איסוף" : kind === "in" ? "⬇ החזרה" : kind === "late" ? "⚠ באיחור" : "";
  return (
    <button onClick={() => onOpen(o.id)} className="card" style={{ textAlign: "right", padding: "10px 12px", cursor: "pointer", display: "flex", flexDirection: "column", gap: 4, width: "100%",
      borderColor: kind === "late" ? "var(--bad)" : undefined }}>
      <div className="row" style={{ gap: 8, justifyContent: "space-between" }}>
        <b>{icon && <span style={{ color: kind === "out" ? "var(--acc)" : kind === "in" ? "var(--cyan)" : "var(--bad)" }}>{icon} · </span>}#{o.id + 1000} {o.customer_name}</b><Badge s={o.status} />
      </div>
      <div className="mut" style={{ fontSize: 13 }}>
        {o.pickup_method === "delivery" ? "🚚 משלוח" : "🏠 איסוף עצמי"}{o.pickup_time && ` · ${o.pickup_time}`} · {he(o.pickup_date)}–{he(o.return_date)} · {money(o.total)} {o.paid ? "✓ שולם" : `· ${payLabel(o.payment_method)}, טרם שולם`}
      </div>
      <div style={{ fontSize: 13 }}>{o.items.map((i) => `${i.name} ×${i.qty}`).join(" · ")}</div>
    </button>
  );
}

function Calendar({ tick, onOpen, onAuth }: { tick: number; onOpen: (id: number) => void; onAuth: (e: any) => void }) {
  const today = iso(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState(today);
  const first = month + "-01";
  const start = addDays(first, -new Date(first + "T12:00:00").getDay());
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const { orders, err } = useOrders(addDays(start, -60), days[41], tick, onAuth);
  const live = orders.filter((o) => o.status !== "cancelled");
  const late = live.filter((o) => o.status === "picked_up" && o.return_date < today);
  const out = (d: string) => live.filter((o) => o.pickup_date === d && ["new", "approved"].includes(o.status));
  const back = (d: string) => live.filter((o) => o.return_date === d && o.status !== "returned");
  const newOnes = live.filter((o) => o.status === "new");
  const moveMonth = (n: number) => { const d = new Date(first + "T12:00:00"); d.setMonth(d.getMonth() + n); setMonth(iso(d).slice(0, 7)); };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {err && <p className="err">{err}</p>}
      <div className="grid2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        <section className="card" style={{ padding: 16 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>היום, {he(today, { weekday: "long", day: "numeric", month: "numeric" })}</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {late.map((o) => <OrderLine key={"l" + o.id} o={o} kind="late" onOpen={onOpen} />)}
            {out(today).map((o) => <OrderLine key={"o" + o.id} o={o} kind="out" onOpen={onOpen} />)}
            {back(today).map((o) => <OrderLine key={"b" + o.id} o={o} kind="in" onOpen={onOpen} />)}
            {!late.length && !out(today).length && !back(today).length && <p className="mut" style={{ margin: 0 }}>אין היום איסופים או החזרות.</p>}
          </div>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>ממתינות לאישור ({newOnes.length})</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {newOnes.map((o) => <OrderLine key={o.id} o={o} onOpen={onOpen} />)}
            {!newOnes.length && <p className="mut" style={{ margin: 0 }}>אין הזמנות חדשות.</p>}
          </div>
        </section>
      </div>

      <section className="card" style={{ padding: 16 }}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>{new Date(first + "T12:00:00").toLocaleDateString("he-IL", { month: "long", year: "numeric" })}</h2>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn sm" onClick={() => moveMonth(-1)}>→ הקודם</button>
            <button className="btn sm" onClick={() => { setMonth(today.slice(0, 7)); setDay(today); }}>היום</button>
            <button className="btn sm" onClick={() => moveMonth(1)}>הבא ←</button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
          {["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"].map((d) => <div key={d} className="mut" style={{ fontSize: 13, textAlign: "center" }}>{d}</div>)}
          {days.map((d) => {
            const o = out(d), b = back(d), busy = live.filter((x) => x.pickup_date <= d && x.return_date >= d).length;
            return (
              <button key={d} onClick={() => setDay(d)} aria-pressed={day === d} aria-label={`${he(d, { day: "numeric", month: "long" })}: ${o.length} איסופים, ${b.length} החזרות`}
                style={{ minHeight: 74, padding: 6, borderRadius: 10, cursor: "pointer", textAlign: "right", display: "flex", flexDirection: "column", gap: 3,
                  background: day === d ? "rgba(255,79,184,.18)" : "var(--panel2)", border: `1px solid ${d === today ? "var(--acc)" : day === d ? "var(--soft)" : "var(--line)"}`,
                  opacity: d.slice(0, 7) === month ? 1 : 0.4 }}>
                <span style={{ fontSize: 13 }}>{+d.slice(8)}</span>
                {o.length > 0 && <span style={{ fontSize: 12, color: "var(--acc)" }}>⬆ {o.length}</span>}
                {b.length > 0 && <span style={{ fontSize: 12, color: "var(--cyan)" }}>⬇ {b.length}</span>}
                {busy > 0 && !o.length && !b.length && <span style={{ fontSize: 12 }} className="mut">● {busy}</span>}
              </button>);
          })}
        </div>
        <div className="mut" style={{ fontSize: 13, marginTop: 8 }}>⬆ איסוף · ⬇ החזרה · ● הזמנות שהציוד שלהן בחוץ</div>
      </section>

      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ margin: "0 0 10px", fontSize: 20 }}>{he(day, { weekday: "long", day: "numeric", month: "long" })}</h2>
        <div style={{ display: "grid", gap: 8 }}>
          {out(day).map((o) => <OrderLine key={"o" + o.id} o={o} kind="out" onOpen={onOpen} />)}
          {back(day).map((o) => <OrderLine key={"b" + o.id} o={o} kind="in" onOpen={onOpen} />)}
          {live.filter((x) => x.pickup_date < day && x.return_date > day).map((o) => <OrderLine key={"m" + o.id} o={o} onOpen={onOpen} />)}
          {!live.some((x) => x.pickup_date <= day && x.return_date >= day) && <p className="mut" style={{ margin: 0 }}>אין הזמנות ביום הזה.</p>}
        </div>
      </section>
    </div>
  );
}

function Orders({ tick, onOpen, onAuth }: { tick: number; onOpen: (id: number) => void; onAuth: (e: any) => void }) {
  const [filter, setFilter] = useState("active"), [q, setQ] = useState("");
  const { orders, err } = useOrders("1900-01-01", "2999-12-31", tick, onAuth);
  const list = orders.filter((o) => (filter === "all" ? true : filter === "active" ? ["new", "approved", "picked_up"].includes(o.status) : o.status === filter))
    .filter((o) => !q || [o.customer_name, o.institution, o.phone, o.email, String(o.id + 1000)].some((x) => x.includes(q)));
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="row">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: "auto" }} aria-label="סינון">
          <option value="active">פעילות</option><option value="new">חדשות</option><option value="approved">מאושרות</option><option value="picked_up">אצל הלקוחה</option>
          <option value="returned">הוחזרו</option><option value="cancelled">בוטלו</option><option value="all">הכול</option>
        </select>
        <input placeholder="חיפוש לפי שם, טלפון או מספר הזמנה" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 340 }} />
        <span className="mut">{list.length} הזמנות</span>
        <button className="btn sm" disabled={!list.length} style={{ marginInlineStart: "auto" }}
          onClick={() => window.open(`/admin/receipts?ids=${list.map((o) => o.id).join(",")}`, "_blank")}>
          הדפסת קבלות לכל {list.length} ההזמנות המוצגות
        </button>
      </div>
      {err && <p className="err">{err}</p>}
      <div style={{ display: "grid", gap: 8 }}>{list.map((o) => <OrderLine key={o.id} o={o} onOpen={onOpen} />)}</div>
    </div>
  );
}

function OrderDrawer({ id, onClose, onChanged, onAuth }: { id: number; onClose: () => void; onChanged: () => void; onAuth: (e: any) => void }) {
  const [d, setD] = useState<any>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [notes, setNotes] = useState("");
  const load = useCallback(() => api(`/api/admin/orders?id=${id}`).then((x) => { setD(x); setNotes(x.order.admin_notes); }).catch((e) => { onAuth(e); setErr(e.message); }), [id, onAuth]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  const patch = async (b: any) => {
    setBusy(true); setErr("");
    try { await api("/api/admin/orders", { method: "PATCH", body: JSON.stringify({ id, ...b }) }); await load(); onChanged(); } catch (e: any) { onAuth(e); setErr(e.message); }
    setBusy(false);
  };
  const o = d?.order;
  return (
    <div role="dialog" aria-modal="true" aria-label="פרטי הזמנה" onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 30, background: "rgba(5,6,15,.7)", display: "flex", justifyContent: "flex-start" }}>
      <div style={{ width: "min(560px, 100%)", height: "100%", overflowY: "auto", background: "var(--panel)", borderInlineEnd: "1px solid var(--line2)", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0, fontSize: 26 }}>הזמנה #{id + 1000}</h2>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn sm" onClick={() => window.open(`/admin/receipts?ids=${id}&print=1`, "_blank")}>הדפסת קבלה</button>
            <button className="btn sm" onClick={onClose}>סגירה ✕</button>
          </div>
        </div>
        {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
        {!o ? <p className="mut">טוען…</p> : <>
          <div className="row"><Badge s={o.status} /><span className="mut" style={{ fontSize: 13 }}>התקבלה {new Date(o.created_at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}</span></div>
          <div className="row" style={{ gap: 8 }}>
            {o.status === "new" && <button className="btn pri sm" disabled={busy} onClick={() => patch({ status: "approved" })}>אישור ושליחת מייל ללקוחה</button>}
            {["new", "approved"].includes(o.status) && <button className="btn sm" disabled={busy} onClick={() => patch({ status: "picked_up" })}>⬆ הציוד נמסר</button>}
            {o.status === "picked_up" && <button className="btn pri sm" disabled={busy} onClick={() => patch({ status: "returned" })}>⬇ הציוד הוחזר</button>}
            {["new", "approved"].includes(o.status) && <button className="btn sm" disabled={busy} onClick={() => confirm("לבטל את ההזמנה? הציוד ישתחרר לאחרות.") && patch({ status: "cancelled" })}>ביטול</button>}
            {["cancelled", "returned"].includes(o.status) && <button className="btn sm" disabled={busy} onClick={() => patch({ status: "approved" })}>החזרה למאושרת</button>}
          </div>
          <section style={{ display: "grid", gap: 4 }}>
            <b>{o.customer_name}{o.institution && ` · ${o.institution}`}</b>
            <div className="row" style={{ gap: 8 }}>
              <a className="btn sm" href={`tel:${o.phone}`} dir="ltr">{o.phone}</a>
              <a className="btn sm" href={wa(o.phone)} target="_blank" rel="noopener">וואטסאפ</a>
              <a className="btn sm" href={`mailto:${o.email}`}>{o.email}</a>
            </div>
          </section>
          <section className="grid2" style={{ fontSize: 15 }}>
            <div><div className="mut" style={{ fontSize: 13 }}>אירוע</div>{he(o.event_date, { weekday: "long", day: "numeric", month: "numeric" })}</div>
            <div><div className="mut" style={{ fontSize: 13 }}>{o.pickup_method === "delivery" ? "🚚 משלוח" : "🏠 איסוף עצמי"}</div>{he(o.pickup_date)}{o.pickup_time && `, ${o.pickup_time}`}{o.address && <div>{o.address}</div>}</div>
            <div><div className="mut" style={{ fontSize: 13 }}>החזרה עד</div>{he(o.return_date)}</div>
          </section>
          <table><tbody>
            {d.items.map((i: any) => <tr key={i.id}><td>{i.code}</td><td>{i.name}{i.parts && <div className="mut" style={{ fontSize: 12 }}>לארוז: {i.parts}</div>}</td><td>×{i.qty}</td><td>{money(i.qty * i.price)}</td></tr>)}
            {Number(o.delivery_fee) > 0 && <tr><td></td><td>משלוח</td><td></td><td>{money(o.delivery_fee)}</td></tr>}
            <tr><td></td><td><b>סה״כ</b></td><td></td><td><b>{money(o.total)}</b></td></tr>
          </tbody></table>
          {o.notes && <p style={{ margin: 0 }}><span className="mut">הערת הלקוחה: </span>{o.notes}</p>}
          <section className="card" style={{ padding: 14, display: "grid", gap: 10 }}>
            <label className="row" style={{ gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={o.paid} disabled={busy} onChange={(e) => patch({ paid: e.target.checked })} />
              שולם (בחרה: {payLabel(o.payment_method)})
            </label>
            <label className="f">פיקדון {money(o.deposit)}
              <select value={o.deposit_status} disabled={busy} onChange={(e) => patch({ deposit_status: e.target.value })}>
                <option value="pending">טרם התקבל</option><option value="received">התקבל</option><option value="returned">הוחזר ללקוחה</option><option value="kept">קוזז (נזק/חוסר)</option>
              </select></label>
            <label className="f">הערה פנימית (רק את רואה)<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== o.admin_notes && patch({ admin_notes: notes })} /></label>
          </section>
          <section>
            <div className="mut" style={{ fontSize: 13 }}>טופס אחריות נחתם ע״י {o.signed_name}</div>
            <img src={o.signature} alt="חתימה" style={{ width: 200, background: "#F4F5FB", borderRadius: 8, marginTop: 4 }} />
            <div><a href={`/order/${o.token}`} target="_blank">הדף של הלקוחה וטופס האחריות המלא ↗</a></div>
          </section>
          <section>
            <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>היסטוריה</h3>
            {d.events.map((e: any, i: number) => <div key={i} style={{ fontSize: 14 }}><span className="mut">{new Date(e.at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}</span> · {e.text}</div>)}
          </section>
        </>}
      </div>
    </div>
  );
}

const EMPTY = { id: 0, code: "", name: "", description: "", category: "", unit: "יחידה", price: 0, stock: 1, kind: "rent", active: true, sort: 0, image: "", parts: "" };

function Products({ onAuth }: { onAuth: (e: any) => void }) {
  const today = iso(new Date());
  const [from, setFrom] = useState(today), [to, setTo] = useState(today);
  const [list, setList] = useState<any[]>([]), [err, setErr] = useState(""), [edit, setEdit] = useState<any>(null), [tick, setTick] = useState(0);
  useEffect(() => { api(`/api/admin/products?from=${from}&to=${to < from ? from : to}`).then((d) => setList(d.products)).catch((e) => { onAuth(e); setErr(e.message); }); }, [from, to, tick, onAuth]);
  const cats = useMemo(() => Array.from(new Set(list.map((p) => p.category).filter(Boolean))), [list]);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <label className="f" style={{ width: 170 }}>מלאי פנוי מ־<input type="date" value={from} onChange={(e) => { setFrom(e.target.value); if (e.target.value > to) setTo(e.target.value); }} /></label>
          <label className="f" style={{ width: 170 }}>עד<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
        <button className="btn pri" onClick={() => setEdit({ ...EMPTY })}>+ מוצר חדש</button>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th></th><th>מק״ט</th><th>מוצר</th><th>מחיר</th><th>במלאי / תכולה</th><th>תפוס</th><th>פנוי</th><th></th></tr></thead>
          <tbody>{list.map((p) => (
            <tr key={p.id} style={{ opacity: p.active ? 1 : 0.5 }}>
              <td style={{ width: 56 }}><div style={{ width: 46, borderRadius: 8, overflow: "hidden" }}><Thumb p={p} h={46} /></div></td>
              <td>{p.code}</td>
              <td><b>{p.name}</b>{!p.active && " (מוסתר)"}{p.kind === "sale" && <span className="chip" style={{ marginInlineStart: 6 }}>למכירה</span>}{p.kind === "bundle" && <span className="chip" style={{ marginInlineStart: 6 }}>חבילה</span>}<div className="mut" style={{ fontSize: 13 }}>{p.category} · {p.unit}</div></td>
              <td>{money(p.price)}</td><td>{p.kind === "bundle" ? <span className="mut" style={{ fontSize: 12 }} dir="ltr">{p.parts}</span> : p.stock}</td>
              <td style={{ color: p.reserved ? "var(--warn)" : undefined }}>{p.kind === "bundle" ? "" : p.reserved}</td>
              <td style={{ color: p.free <= 0 ? "var(--bad)" : "var(--acc)", fontWeight: 700 }}>{p.free}</td>
              <td><button className="btn sm" onClick={() => setEdit({ ...p })}>עריכה</button></td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {edit && <ProductForm p={edit} cats={cats} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); setTick((t) => t + 1); }} onAuth={onAuth} />}
    </div>
  );
}

// Shrinks the image in the browser before uploading, so even a phone photo loads quickly.
function shrink(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const m = 900, r = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
      res(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => rej(new Error("לא הצלחתי לקרוא את התמונה"));
    img.src = URL.createObjectURL(file);
  });
}

function ProductForm({ p, cats, onClose, onSaved, onAuth }: { p: any; cats: string[]; onClose: () => void; onSaved: () => void; onAuth: (e: any) => void }) {
  const [f, setF] = useState<any>(p), [newImg, setNewImg] = useState<string | null | undefined>(undefined), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const save = async () => {
    setBusy(true); setErr("");
    try { await api("/api/admin/products", { method: f.id ? "PATCH" : "POST", body: JSON.stringify({ ...f, image: newImg }) }); onSaved(); }
    catch (e: any) { onAuth(e); setErr(e.message); setBusy(false); }
  };
  const preview = newImg === null ? "" : newImg || f.image;
  return (
    <div role="dialog" aria-modal="true" aria-label="עריכת מוצר" style={{ position: "fixed", inset: 0, zIndex: 30, background: "rgba(5,6,15,.75)", overflowY: "auto" }}>
      <div className="card wrap" style={{ maxWidth: 640, margin: "30px auto", padding: 22, display: "grid", gap: 14 }}>
        <div className="row" style={{ justifyContent: "space-between" }}><h2 style={{ margin: 0, fontSize: 24 }}>{f.id ? "עריכת מוצר" : "מוצר חדש"}</h2><button className="btn sm" onClick={onClose}>✕</button></div>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div style={{ width: 140, borderRadius: 12, overflow: "hidden" }}><Thumb p={{ image: preview, code: f.code || "?", name: f.name }} /></div>
          <div style={{ display: "grid", gap: 8 }}>
            <label className="btn sm" style={{ cursor: "pointer" }}>העלאת תמונה
              <input type="file" accept="image/*" className="sr" onChange={async (e) => { const file = e.target.files?.[0]; if (file) try { setNewImg(await shrink(file)); } catch (x: any) { setErr(x.message); } }} /></label>
            {preview && <button className="btn sm" onClick={() => setNewImg(null)}>הסרת התמונה</button>}
          </div>
        </div>
        <div className="grid2">
          <label className="f">מק״ט *<input value={f.code} onChange={(e) => set("code", e.target.value)} /></label>
          <label className="f">שם *<input value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label className="f">קטגוריה<input list="cats" value={f.category} onChange={(e) => set("category", e.target.value)} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></label>
          <label className="f">יחידה (למשל: יחידה, זוג, סט של 6)<input value={f.unit} onChange={(e) => set("unit", e.target.value)} /></label>
          <label className="f">מחיר ליחידה ₪<input type="number" min={0} step="0.5" value={f.price} onChange={(e) => set("price", e.target.value)} /></label>
          {f.kind !== "bundle" && <label className="f">כמה יש במלאי<input type="number" min={0} value={f.stock} onChange={(e) => set("stock", e.target.value)} /></label>}
          <label className="f">סוג<select value={f.kind} onChange={(e) => set("kind", e.target.value)}><option value="rent">להשכרה (חוזר אלייך)</option><option value="sale">למכירה (נשאר אצל הלקוחה)</option><option value="bundle">חבילה (כמה פריטים יחד)</option></select></label>
          <label className="f">סדר בקטלוג (מספר קטן = למעלה)<input type="number" value={f.sort} onChange={(e) => set("sort", e.target.value)} /></label>
        </div>
        {f.kind === "bundle" && <label className="f">מה בחבילה: מק״ט×כמות, מופרדים בפסיקים (למשל C1×35, B2×1). המלאי של החבילה מחושב לבד לפי הפריטים.
          <input value={f.parts || ""} onChange={(e) => set("parts", e.target.value)} dir="ltr" style={{ textAlign: "right" }} /></label>}
        <label className="f">תיאור<textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} /></label>
        <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} />מוצג באתר</label>
        {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
        <div className="row"><button className="btn pri" disabled={busy || !f.code || !f.name} onClick={save}>{busy ? "שומרת…" : "שמירה"}</button><button className="btn" onClick={onClose}>ביטול</button></div>
      </div>
    </div>
  );
}

const FIELDS: [string, string, string?][] = [
  ["business_name", "שם העסק"], ["tagline", "סלוגן"], ["area", "אזור שירות"], ["phone", "טלפון"], ["email", "מייל העסק (כתובת השולח ללקוחות)"], ["phone2", "טלפון נוסף ליצירת קשר"], ["email2", "מייל נוסף ליצירת קשר"], ["admin_emails", "צוות: מיילים שמקבלים הזמנות ורואים ניהול (מופרדים בפסיק)"],
  ["deposit", "פיקדון ₪"], ["min_order", "מינימום הזמנה ₪"], ["late_fee", "קנס איחור ליום ₪"], ["delivery_fee", "מחיר משלוח ₪"],
  ["pickup_address", "כתובת איסוף (נשלחת רק אחרי אישור)"], ["pickup_hours", "שעות איסוף והחזרה"],
  ["bit_phone", "מספר לתשלום בביט / פייבוקס"], ["payment_link", "קישור לדף תשלום באשראי (אם תפתחי סליקה)"], ["terms", "טופס אחריות", "area"],
];

function Settings({ onAuth }: { onAuth: (e: any) => void }) {
  const [s, setS] = useState<Record<string, string> | null>(null), [mail, setMail] = useState(false), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  useEffect(() => { api("/api/admin/settings").then((d) => { setS(d.settings); setMail(d.mail); }).catch((e) => { onAuth(e); setErr(e.message); }); }, [onAuth]);
  if (!s) return <p className="mut">{err || "טוען…"}</p>;
  return (
    <div className="card" style={{ padding: 20, display: "grid", gap: 14, maxWidth: 820 }}>
      <h2 style={{ margin: 0, fontSize: 24 }}>הגדרות</h2>
      {!mail && <p className="err" style={{ margin: 0 }}>שליחת מיילים עוד לא מחוברת (חסר BREVO_API_KEY). ההזמנות נשמרות ומופיעות כאן, אבל מיילים לא יוצאים.</p>}
      <div className="grid2">
        {FIELDS.filter((x) => !x[2]).map(([k, l]) => <label key={k} className="f">{l}<input value={s[k] ?? ""} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>)}
        <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={s.bit_enabled === "1"} onChange={(e) => setS({ ...s, bit_enabled: e.target.checked ? "1" : "0" })} />להציע תשלום מראש בביט</label>
        <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={s.delivery_enabled === "1"} onChange={(e) => setS({ ...s, delivery_enabled: e.target.checked ? "1" : "0" })} />להציע משלוח</label>
      </div>
      <label className="f">טופס אחריות. אפשר לכתוב {"{deposit}"} ו־{"{late_fee}"} והם יוחלפו בסכומים.
        <textarea rows={10} value={s.terms} onChange={(e) => setS({ ...s, terms: e.target.value })} /></label>
      {msg && <p className="ok" style={{ margin: 0 }}>{msg}</p>}{err && <p className="err" style={{ margin: 0 }}>{err}</p>}
      <div><button className="btn pri" onClick={async () => { setMsg(""); setErr(""); try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(s) }); setMsg("נשמר. הזמנות חדשות יקבלו את ההגדרות החדשות."); } catch (e: any) { onAuth(e); setErr(e.message); } }}>שמירה</button></div>
    </div>
  );
}

function Messages({ onAuth }: { onAuth: (e: any) => void }) {
  const [list, setList] = useState<any[] | null>(null), [tick, setTick] = useState(0);
  useEffect(() => { api("/api/admin/messages").then((d) => setList(d.messages)).catch(onAuth); }, [tick, onAuth]);
  if (!list) return <p className="mut">טוען…</p>;
  if (!list.length) return <p className="mut">עוד אין הודעות. הודעות ורעיונות שנשלחים מעמוד "צור קשר" באתר יופיעו כאן, וגם יגיעו אלייך למייל.</p>;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      {list.map((m) => (
        <div key={m.id} className="card" style={{ padding: 16, opacity: m.handled ? 0.55 : 1, borderInlineStart: `4px solid ${m.kind === "idea" ? "#ffc83d" : m.kind === "catalog" ? "#4fe3ff" : "var(--acc)"}` }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <b>{m.kind === "idea" ? "💡 רעיון" : m.kind === "catalog" ? "📄 ביקשה את הקטלוג במייל" : "✉️ הודעה"} · {m.name || "בלי שם"}{m.contact && <span className="mut" style={{ fontWeight: 400 }}> · <span dir="ltr">{m.contact}</span></span>}</b>
            <span className="mut" style={{ fontSize: 13 }}>{new Date(m.created_at).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <p style={{ whiteSpace: "pre-wrap", margin: "8px 0" }}>{m.text}</p>
          <div className="row" style={{ gap: 8 }}>
            {/^[0-9+\-\s]{9,}$/.test(m.contact || "") && <a className="btn sm" href={wa(m.contact)} target="_blank" rel="noopener">וואטסאפ</a>}
            {/@/.test(m.contact || "") && <a className="btn sm" href={`mailto:${m.contact}`}>מייל</a>}
            <button className="btn sm" onClick={async () => { await api("/api/admin/messages", { method: "PATCH", body: JSON.stringify({ id: m.id, handled: !m.handled }) }); setTick((t) => t + 1); }}>{m.handled ? "סימון כלא טופל" : "✓ טופל"}</button>
          </div>
        </div>))}
    </div>
  );
}
