"use client";
import { useEffect, useMemo, useState } from "react";
import Signature from "./Signature";

type P = { id: number; code: string; name: string; description: string; category: string; unit: string; price: number; kind: string; stock: number; image: string; available: number | null };
type S = { business_name: string; tagline: string; phone: string; email: string; deposit: number; min_order: number; delivery_enabled: boolean; delivery_fee: number; pickup_address: string; pickup_hours: string; terms: string; card_available: boolean; bit_enabled: boolean; bit_phone: string };

const money = (n: number) => "₪" + n.toLocaleString("he-IL", { maximumFractionDigits: 2 });
const iso = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
const heDate = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" });

export function Thumb({ p, h }: { p: { image: string; code: string; name: string }; h?: number }) {
  if (p.image) return <img src={p.image} alt={p.name} loading="lazy" style={{ display: "block", width: "100%", aspectRatio: h ? undefined : "1", height: h, objectFit: "cover" }} />;
  return (
    <div aria-hidden style={{ width: "100%", aspectRatio: h ? undefined : "1", height: h, display: "grid", placeItems: "center",
      background: "radial-gradient(circle at 30% 30%, #FF5FD7 0, transparent 45%), radial-gradient(circle at 70% 70%, #4FE3FF 0, transparent 50%), #1A1D36" }}>
      <span className="disp" style={{ fontSize: h ? 18 : 42, color: "#fff", textShadow: "0 0 18px #C6FF3D" }}>{p.code}</span>
    </div>
  );
}

export default function Store() {
  const today = iso(new Date());
  const [s, setS] = useState<S | null>(null);
  const [products, setProducts] = useState<P[]>([]);
  const [err, setErr] = useState("");
  const [event, setEvent] = useState("");
  const [pickup, setPickup] = useState("");
  const [ret, setRet] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cat, setCat] = useState("הכול");
  const [checkout, setCheckout] = useState(false);
  const [loading, setLoading] = useState(false);

  const datesOk = !!(event && pickup && ret && pickup <= event && event <= ret && pickup >= today);

  useEffect(() => {
    try { const c = JSON.parse(localStorage.getItem("cart") || "{}"); if (c && typeof c === "object") setCart(c); } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} }, [cart]);

  useEffect(() => {
    setLoading(true);
    const q = datesOk ? `?from=${pickup}&to=${ret}` : "";
    fetch("/api/catalog" + q).then((r) => r.json()).then((d) => {
      if (d.error) return setErr(d.error);
      setErr(""); setS(d.settings); setProducts(d.products);
    }).catch(() => setErr("אין חיבור. בדקי את האינטרנט ונסי שוב.")).finally(() => setLoading(false));
  }, [pickup, ret, datesOk]);

  const pickEvent = (v: string) => {
    setEvent(v);
    if (!v) return;
    const p = addDays(v, -1);
    setPickup(p < today ? today : p);
    setRet(addDays(v, 1));
  };

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const lines = Object.entries(cart).map(([id, q]) => ({ p: byId.get(+id)!, q })).filter((l) => l.p && l.q > 0);
  const subtotal = lines.reduce((t, l) => t + l.p.price * l.q, 0);
  const count = lines.reduce((t, l) => t + l.q, 0);
  const over = lines.filter((l) => l.p.available !== null && l.q > l.p.available);
  const cats = ["הכול", ...Array.from(new Set(products.map((p) => p.category)))];
  const shown = products.filter((p) => cat === "הכול" || p.category === cat);

  const setQty = (p: P, q: number) => {
    const max = p.available ?? p.stock;
    q = Math.max(0, Math.min(q, max));
    setCart((c) => { const n = { ...c }; if (q) n[p.id] = q; else delete n[p.id]; return n; });
  };

  if (!s && err) return <div className="wrap" style={{ paddingTop: 60 }}><p className="err">{err}</p></div>;

  return (
    <div style={{ paddingBottom: count ? 110 : 30 }}>
      <header style={{ borderBottom: "1px solid var(--line)", padding: "44px 0 34px", background: "radial-gradient(ellipse at 85% 0, rgba(255,95,215,.18), transparent 55%), radial-gradient(ellipse at 10% 100%, rgba(79,227,255,.13), transparent 50%)" }}>
        <div className="wrap">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ maxWidth: 620 }}>
              <h1 style={{ margin: 0, fontSize: "clamp(44px, 9vw, 76px)", lineHeight: 1, color: "var(--acc)", textShadow: "0 0 28px rgba(198,255,61,.45)" }}>{s?.business_name || " "}</h1>
              <p style={{ margin: "10px 0 0", fontSize: 21, color: "var(--soft)" }}>{s?.tagline}</p>
              <p style={{ margin: "14px 0 0", color: "var(--mut)" }}>השכרת תאורה, אביזרי זוהר וציוד במה למסיבות, לבתי ספר ולאירועים. בוחרים תאריך, רואים מה פנוי ומזמינים, הכול כאן.</p>
            </div>
            {s && <div className="card" style={{ padding: "12px 16px", fontSize: 15 }}>
              <div><a href={`tel:${s.phone.replace(/\D/g, "")}`} style={{ color: "var(--ink)", textDecoration: "none" }}>📞 {s.phone}</a></div>
              <div><a href={`mailto:${s.email}`}>{s.email}</a></div>
            </div>}
          </div>

          <section aria-labelledby="dates" className="card" style={{ marginTop: 28, padding: 20 }}>
            <h2 id="dates" style={{ margin: "0 0 4px", fontSize: 24 }}>1. מתי האירוע?</h2>
            <p className="mut" style={{ margin: "0 0 14px", fontSize: 15 }}>לפי התאריכים נראה לך כמה מכל פריט פנוי. את האיסוף וההחזרה אפשר לשנות.</p>
            <div className="grid2">
              <label className="f">תאריך האירוע<input type="date" min={today} value={event} onChange={(e) => pickEvent(e.target.value)} /></label>
              <label className="f">איסוף הציוד<input type="date" min={today} max={event || undefined} value={pickup} onChange={(e) => setPickup(e.target.value)} disabled={!event} /></label>
              <label className="f">החזרת הציוד<input type="date" min={event || today} value={ret} onChange={(e) => setRet(e.target.value)} disabled={!event} /></label>
            </div>
            {event && !datesOk && <p className="err" style={{ marginBottom: 0 }}>האיסוף צריך להיות היום או אחר כך, לפני האירוע או בו ביום, וההחזרה ביום האירוע או אחריו.</p>}
          </section>
        </div>
      </header>

      <nav aria-label="קטגוריות" style={{ position: "sticky", top: 0, zIndex: 5, background: "rgba(13,15,31,.95)", borderBottom: "1px solid var(--line)", backdropFilter: "blur(6px)" }}>
        <div className="wrap" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "10px 20px" }}>
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className="btn sm" aria-pressed={cat === c}
              style={{ borderRadius: 999, flex: "none", ...(cat === c ? { background: "var(--acc)", color: "var(--bg)", borderColor: "var(--acc)" } : {}) }}>{c}</button>
          ))}
        </div>
      </nav>

      <main className="wrap" style={{ paddingTop: 24 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 24 }}>2. בוחרים פריטים</h2>
        <p className="mut" style={{ margin: "0 0 18px", fontSize: 15 }}>
          {datesOk ? `הזמינות מחושבת לתאריכים ${heDate(pickup)} עד ${heDate(ret)}.` : "בחרי קודם תאריך אירוע, ואז תראי כמה פנוי מכל פריט."}
          {loading && " · מעדכן…"}
        </p>
        {err && <p className="err">{err}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 18 }}>
          {shown.map((p) => {
            const q = cart[p.id] || 0, av = p.available;
            const none = av === 0;
            return (
              <article key={p.id} className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column", opacity: none && !q ? 0.55 : 1 }}>
                <div style={{ position: "relative" }}>
                  <Thumb p={p} />
                  <span style={{ position: "absolute", top: 10, right: 10, padding: "3px 9px", borderRadius: 8, background: "var(--bg)", color: "var(--acc)", fontSize: 13, fontWeight: 700 }}>מק״ט {p.code}</span>
                  {p.kind === "sale" && <span style={{ position: "absolute", top: 10, left: 10, padding: "3px 9px", borderRadius: 8, background: "var(--pink)", color: "#fff", fontSize: 13, fontWeight: 700 }}>למכירה</span>}
                </div>
                <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <h3 style={{ margin: 0, fontFamily: "Rubik", fontWeight: 700, fontSize: 18, lineHeight: 1.3 }}>{p.name}</h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--soft)", flex: 1 }}>{p.description}</p>
                  <div className="row" style={{ justifyContent: "space-between", fontSize: 14, borderTop: "1px dashed var(--line2)", paddingTop: 10 }}>
                    <span><b style={{ fontSize: 18 }}>{money(p.price)}</b> <span className="mut">/ {p.unit}</span></span>
                    <span style={{ color: av === null ? "var(--mut)" : none ? "var(--bad)" : "var(--acc)" }}>
                      {av === null ? `במלאי: ${p.stock}` : none ? "תפוס בתאריכים האלה" : `פנוי: ${av}`}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    {q === 0 ? (
                      <button className="btn pri" style={{ flex: 1 }} disabled={!datesOk || none} onClick={() => setQty(p, 1)}>
                        {datesOk ? "הוספה להזמנה" : "בחרי תאריך קודם"}
                      </button>
                    ) : (
                      <div className="row" style={{ gap: 6, flex: 1, justifyContent: "space-between" }}>
                        <button className="btn sm" aria-label="פחות" onClick={() => setQty(p, q - 1)}>−</button>
                        <input aria-label={`כמות ${p.name}`} inputMode="numeric" value={q} onChange={(e) => setQty(p, +e.target.value.replace(/\D/g, "") || 0)}
                          style={{ width: 70, textAlign: "center", minHeight: 36 }} />
                        <button className="btn sm" aria-label="עוד" disabled={av !== null && q >= av} onClick={() => setQty(p, q + 1)}>+</button>
                        {av !== null && q > av && <span style={{ color: "var(--bad)", fontSize: 13 }}>נשארו {av}</span>}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {s && <footer className="mut" style={{ marginTop: 40, fontSize: 14, textAlign: "center" }}>
          מינימום הזמנה {money(s.min_order)} · פיקדון {money(s.deposit)} שמוחזר אחרי בדיקת הציוד · סוללות כלולות<br />
          {s.pickup_hours && <>שעות איסוף והחזרה: {s.pickup_hours} · </>}{s.business_name} · {s.phone}
          <div style={{ marginTop: 10 }}><a href="/admin" className="mut" style={{ fontSize: 12 }}>כניסת מנהלת</a></div>
        </footer>}
      </main>

      {count > 0 && !checkout && (
        <div className="noprint" style={{ position: "fixed", insetInline: 0, bottom: 0, zIndex: 10, background: "rgba(22,25,53,.97)", borderTop: "1px solid var(--line2)", padding: "12px 0" }}>
          <div className="wrap row" style={{ justifyContent: "space-between" }}>
            <div><b>{count} פריטים</b> · {money(subtotal)}{s && subtotal < s.min_order && <span className="mut" style={{ fontSize: 14 }}> · חסרים {money(s.min_order - subtotal)} למינימום</span>}</div>
            <button className="btn pri" onClick={() => setCheckout(true)} disabled={!datesOk}>3. להשלמת ההזמנה ←</button>
          </div>
        </div>
      )}

      {checkout && s && <Checkout s={s} lines={lines} subtotal={subtotal} over={over.map((l) => l.p.name)} event={event} pickup={pickup} ret={ret}
        onClose={() => setCheckout(false)} setQty={setQty} onDone={(token) => { try { localStorage.removeItem("cart"); } catch {} location.href = "/order/" + token; }} />}
    </div>
  );
}

function Checkout({ s, lines, subtotal, over, event, pickup, ret, onClose, onDone, setQty }: {
  s: S; lines: { p: P; q: number }[]; subtotal: number; over: string[]; event: string; pickup: string; ret: string;
  onClose: () => void; onDone: (t: string) => void; setQty: (p: P, q: number) => void;
}) {
  const [f, setF] = useState({ customer_name: "", institution: "", phone: "", email: "", pickup_method: "self", pickup_time: "", address: "", notes: "", payment_method: s.bit_enabled ? "bit" : "on_pickup", signed_name: "", agree: false });
  const [signature, setSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  const fee = f.pickup_method === "delivery" ? s.delivery_fee : 0;
  const total = subtotal + fee;
  const missing = [
    !f.customer_name && "שם", !f.phone && "טלפון", !f.email && "מייל", f.pickup_method === "delivery" && !f.address && "כתובת למשלוח",
    !signature && "חתימה", !f.signed_name && "שם מלא בחתימה", !f.agree && "אישור התנאים",
  ].filter(Boolean) as string[];
  const blocked = busy || !lines.length || over.length > 0 || subtotal < s.min_order || missing.length > 0;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  const submit = async () => {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...f, signature, event_date: event, pickup_date: pickup, return_date: ret, items: lines.map((l) => ({ id: l.p.id, qty: l.q })) }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "שגיאה");
      onDone(d.token);
    } catch (e: any) { setErr(e.message || "שגיאה"); setBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="co" style={{ position: "fixed", inset: 0, zIndex: 20, background: "rgba(5,6,15,.8)", overflowY: "auto" }}>
      <div className="wrap" style={{ maxWidth: 860, padding: "24px 16px 60px" }}>
        <div className="card" style={{ padding: "22px clamp(16px, 4vw, 32px)", display: "flex", flexDirection: "column", gap: 22 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 id="co" style={{ margin: 0, fontSize: 28 }}>3. השלמת ההזמנה</h2>
            <button className="btn sm" onClick={onClose}>חזרה לקטלוג</button>
          </div>

          <section>
            <h3 style={{ margin: "0 0 8px", fontSize: 19 }}>ההזמנה</h3>
            <p className="mut" style={{ margin: "0 0 8px", fontSize: 15 }}>אירוע ב{heDate(event)} · איסוף {heDate(pickup)} · החזרה {heDate(ret)}</p>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th>פריט</th><th>כמות</th><th>מחיר</th><th></th></tr></thead>
                <tbody>{lines.map(({ p, q }) => (
                  <tr key={p.id}>
                    <td><b>{p.name}</b> <span className="mut" style={{ fontSize: 13 }}>{p.code} · {p.unit}</span>
                      {p.available !== null && q > p.available && <div style={{ color: "var(--bad)", fontSize: 13 }}>נשארו רק {p.available}</div>}</td>
                    <td><div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
                      <button className="btn sm" aria-label="פחות" onClick={() => setQty(p, q - 1)}>−</button><span style={{ minWidth: 26, textAlign: "center" }}>{q}</span>
                      <button className="btn sm" aria-label="עוד" disabled={p.available !== null && q >= p.available} onClick={() => setQty(p, q + 1)}>+</button></div></td>
                    <td>{money(p.price * q)}</td>
                    <td><button className="btn sm" onClick={() => setQty(p, 0)}>הסרה</button></td>
                  </tr>))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 style={{ margin: "0 0 10px", fontSize: 19 }}>פרטים</h3>
            <div className="grid2">
              <label className="f">שם מלא *<input value={f.customer_name} onChange={(e) => set("customer_name", e.target.value)} autoComplete="name" /></label>
              <label className="f">מוסד / בית ספר (לא חובה)<input value={f.institution} onChange={(e) => set("institution", e.target.value)} /></label>
              <label className="f">טלפון *<input type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" dir="ltr" style={{ textAlign: "right" }} /></label>
              <label className="f">מייל לאישור ההזמנה *<input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" dir="ltr" style={{ textAlign: "right" }} /></label>
            </div>
          </section>

          <section>
            <h3 style={{ margin: "0 0 10px", fontSize: 19 }}>איך מקבלים את הציוד?</h3>
            <div style={{ display: "grid", gap: 10 }}>
              <label className="card row" style={{ padding: 14, gap: 10, cursor: "pointer", borderColor: f.pickup_method === "self" ? "var(--acc)" : undefined }}>
                <input type="radio" name="pm" checked={f.pickup_method === "self"} onChange={() => set("pickup_method", "self")} />
                <span><b>איסוף עצמי</b> · ללא עלות<br /><span className="mut" style={{ fontSize: 14 }}>{s.pickup_address ? `מ${s.pickup_address}. ` : "הכתובת תישלח באישור ההזמנה. "}{s.pickup_hours}</span></span>
              </label>
              {s.delivery_enabled && <label className="card row" style={{ padding: 14, gap: 10, cursor: "pointer", borderColor: f.pickup_method === "delivery" ? "var(--acc)" : undefined }}>
                <input type="radio" name="pm" checked={f.pickup_method === "delivery"} onChange={() => set("pickup_method", "delivery")} />
                <span><b>משלוח והחזרה מהמקום</b> · {money(s.delivery_fee)}</span>
              </label>}
            </div>
            <div className="grid2" style={{ marginTop: 12 }}>
              {f.pickup_method === "delivery" && <label className="f">כתובת למשלוח *<input value={f.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" /></label>}
              <label className="f">שעה מועדפת לאיסוף ב{heDate(pickup)}
                <select value={f.pickup_time} onChange={(e) => set("pickup_time", e.target.value)}>
                  <option value="">גמיש</option>
                  {["בוקר (9:00–12:00)", "צהריים (12:00–16:00)", "אחר הצהריים (16:00–19:00)", "ערב (19:00–21:00)"].map((t) => <option key={t}>{t}</option>)}
                </select></label>
            </div>
            <label className="f" style={{ marginTop: 12 }}>הערות (סוג האירוע, מקום, בקשות מיוחדות)<textarea rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
          </section>

          <section>
            <h3 style={{ margin: "0 0 10px", fontSize: 19 }}>תשלום</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {s.bit_enabled && <label className="card row" style={{ padding: 14, gap: 10, cursor: "pointer", borderColor: f.payment_method === "bit" ? "var(--acc)" : undefined }}>
                <input type="radio" name="pay" checked={f.payment_method === "bit"} onChange={() => set("payment_method", "bit")} />
                <span><b>תשלום מראש בביט / פייבוקס</b><br /><span className="mut" style={{ fontSize: 14 }}>אחרי שליחת ההזמנה תראי את המספר להעברה: <span dir="ltr">{s.bit_phone}</span></span></span>
              </label>}
              {s.card_available && <label className="card row" style={{ padding: 14, gap: 10, cursor: "pointer", borderColor: f.payment_method === "card" ? "var(--acc)" : undefined }}>
                <input type="radio" name="pay" checked={f.payment_method === "card"} onChange={() => set("payment_method", "card")} />
                <span><b>תשלום עכשיו בכרטיס אשראי</b><br /><span className="mut" style={{ fontSize: 14 }}>אחרי שליחת ההזמנה יופיע כפתור לדף תשלום מאובטח.</span></span>
              </label>}
              <label className="card row" style={{ padding: 14, gap: 10, cursor: "pointer", borderColor: f.payment_method === "on_pickup" ? "var(--acc)" : undefined }}>
                <input type="radio" name="pay" checked={f.payment_method === "on_pickup"} onChange={() => set("payment_method", "on_pickup")} />
                <span><b>תשלום באיסוף</b><br /><span className="mut" style={{ fontSize: 14 }}>מזומן, ביט או העברה כשבאים לקחת.</span></span>
              </label>
            </div>
          </section>

          <section>
            <h3 style={{ margin: "0 0 10px", fontSize: 19 }}>טופס אחריות</h3>
            <div style={{ whiteSpace: "pre-wrap", background: "var(--bg)", border: "1px solid var(--line2)", borderRadius: 12, padding: 14, maxHeight: 220, overflowY: "auto", fontSize: 14, color: "var(--soft)" }} tabIndex={0}>{s.terms}</div>
            <div className="grid2" style={{ marginTop: 12, alignItems: "start" }}>
              <label className="f">שם מלא של החותמת *<input value={f.signed_name} onChange={(e) => set("signed_name", e.target.value)} /></label>
              <div><span style={{ fontSize: 14, color: "var(--soft)" }}>חתימה *</span><Signature onChange={setSignature} /></div>
            </div>
            <label className="row" style={{ gap: 10, marginTop: 12, cursor: "pointer", flexWrap: "nowrap", alignItems: "flex-start" }}>
              <input type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} style={{ marginTop: 3 }} />
              <span>קראתי את התנאים ואני מתחייבת להחזיר את הציוד שלם ובזמן.</span>
            </label>
          </section>

          <section className="card" style={{ padding: 16, background: "var(--panel2)" }}>
            <div className="row" style={{ justifyContent: "space-between" }}><span>פריטים</span><span>{money(subtotal)}</span></div>
            {fee > 0 && <div className="row" style={{ justifyContent: "space-between" }}><span>משלוח</span><span>{money(fee)}</span></div>}
            <div className="row" style={{ justifyContent: "space-between", fontSize: 20, fontWeight: 700, marginTop: 6 }}><span>לתשלום</span><span>{money(total)}</span></div>
            <div className="mut" style={{ fontSize: 14 }}>ועוד פיקדון של {money(s.deposit)} שמשולם באיסוף ומוחזר אחרי בדיקת הציוד.</div>
          </section>

          {subtotal < s.min_order && <p className="err" style={{ margin: 0 }}>מינימום הזמנה {money(s.min_order)}.</p>}
          {over.length > 0 && <p className="err" style={{ margin: 0 }}>אין מספיק במלאי: {over.join(", ")}. הקטיני את הכמות.</p>}
          {err && <p className="err" style={{ margin: 0 }} role="alert">{err}</p>}
          <button className="btn pri" style={{ minHeight: 56, fontSize: 19 }} disabled={blocked} onClick={submit}>{busy ? "שולחת…" : "שליחת ההזמנה"}</button>
          {missing.length > 0 && <p className="mut" style={{ margin: "-10px 0 0", fontSize: 14, textAlign: "center" }}>חסר: {missing.join(", ")}</p>}
        </div>
      </div>
    </div>
  );
}
