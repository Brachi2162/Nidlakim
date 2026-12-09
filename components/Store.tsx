"use client";
import { useEffect, useMemo, useState } from "react";
import Signature from "./Signature";

type P = { id: number; code: string; name: string; description: string; category: string; unit: string; price: number; kind: string; stock: number; image: string; available: number | null; parts?: { code: string; name: string; qty: number }[] };
type S = { business_name: string; tagline: string; phone: string; email: string; deposit: number; min_order: number; delivery_enabled: boolean; delivery_fee: number; pickup_address: string; pickup_hours: string; terms: string; card_available: boolean; bit_enabled: boolean; bit_phone: string; area: string };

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
  const [me, setMe] = useState<Me | null>(null);
  const [googleId, setGoogleId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const loadMe = () => fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.customer); setGoogleId(d.google_client_id); }).catch(() => {});
  useEffect(() => { loadMe(); }, []);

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
  const shown = products.filter((p) => p.kind !== "bundle" && (cat === "הכול" || p.category === cat));
  const bundles = products.filter((p) => p.kind === "bundle" && (cat === "הכול" || p.category === cat));

  const setQty = (p: P, q: number) => {
    const max = p.available ?? p.stock;
    q = Math.max(0, Math.min(q, max));
    setCart((c) => { const n = { ...c }; if (q) n[p.id] = q; else delete n[p.id]; return n; });
  };

  if (!s && err) return <div className="wrap" style={{ paddingTop: 60 }}><p className="err">{err}</p></div>;
  const hero = products.filter((p) => p.image && p.kind !== "bundle").slice(0, 6);

  return (
    <div style={{ paddingBottom: count ? 120 : 30 }}>
      <div className="topbar">
        <div className="wrap row" style={{ justifyContent: "space-between", padding: "10px 20px" }}>
          <a href="/" className="logo">🎀 {s?.business_name || "נדלקים!"}</a>
          <div className="row" style={{ gap: 8 }}>
            {s && <a className="btn sm" href={`tel:${s.phone.replace(/\D/g, "")}`} aria-label={`התקשרות ${s.phone}`}>📞 <span dir="ltr" className="phone-num">{s.phone}</span></a>}
            {me ? <AccountMenu me={me} onOut={() => setMe(null)} /> : <button className="btn sm pink" onClick={() => setLogin(true)}>התחברות</button>}
          </div>
        </div>
      </div>

      <header style={{ position: "relative" }}>
        <Leds />
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 40, alignItems: "center", padding: "10px 20px 40px" }}>
          <div>
            <p style={{ margin: 0, color: "var(--cyan)", fontWeight: 500, letterSpacing: 1 }}>השכרת אביזרי אור וזוהר</p>
            <h1 className="neon flicker" style={{ margin: "6px 0 0", fontSize: "clamp(54px, 10vw, 96px)", lineHeight: 1, ["--c" as any]: "#ff5fd7" }}>{s?.business_name || " "}</h1>
            <p className="neon" style={{ margin: "14px 0 0", fontSize: "clamp(22px, 3.4vw, 30px)", fontFamily: "Secular One", ["--c" as any]: "#4fe3ff" }}>{s?.tagline}</p>
            <p style={{ margin: "18px 0 0", color: "var(--soft)", fontSize: 18, maxWidth: 520 }}>וילונות לד, פנסי במה, רחבת ריקודים מוארת ואביזרי זוהר לכל המשתתפות. בוחרים תאריך, רואים מה פנוי ומזמינים בכמה לחיצות.</p>
            <div className="row" style={{ marginTop: 24 }}>
              <a className="btn pri" href="#dates" style={{ minHeight: 52, fontSize: 18, padding: "0 26px" }}>להזמנה ←</a>
              {s && <span className="mut" style={{ fontSize: 14 }}>סוללות כלולות · מינימום הזמנה {money(s.min_order)}<br />📍 {s.area}</span>}
            </div>
          </div>
          <div className="collage" aria-hidden>{hero.map((p) => <img key={p.id} src={p.image} alt="" />)}</div>
        </div>

        <div className="wrap">
          <section id="dates" aria-labelledby="dates-h" className="glass neon-border" style={{ padding: "22px 22px 24px", scrollMarginTop: 80 }}>
            <div className="row" style={{ gap: 12, marginBottom: 14 }}>
              <span className="step">1</span>
              <div><h2 id="dates-h" style={{ margin: 0, fontSize: 26 }}>מתי האירוע?</h2>
                <p className="mut" style={{ margin: 0, fontSize: 15 }}>לפי התאריכים תראי כמה פנוי מכל פריט. את האיסוף וההחזרה אפשר לשנות.</p></div>
            </div>
            <div className="grid2">
              <label className="f">תאריך האירוע<input type="date" min={today} value={event} onChange={(e) => pickEvent(e.target.value)} /></label>
              <label className="f">איסוף הציוד<input type="date" min={today} max={event || undefined} value={pickup} onChange={(e) => setPickup(e.target.value)} disabled={!event} /></label>
              <label className="f">החזרת הציוד<input type="date" min={event || today} value={ret} onChange={(e) => setRet(e.target.value)} disabled={!event} /></label>
            </div>
            {event && !datesOk && <p className="err" style={{ marginBottom: 0 }}>האיסוף צריך להיות היום או אחר כך, לפני האירוע או בו ביום, וההחזרה ביום האירוע או אחריו.</p>}
          </section>
        </div>
      </header>

      <main className="wrap" style={{ paddingTop: 44 }}>
        <div className="row" style={{ gap: 12, marginBottom: 14 }}>
          <span className="step" style={{ ["--c" as any]: "#4fe3ff" }}>2</span>
          <div><h2 style={{ margin: 0, fontSize: 26 }}>בוחרים מה מדליק אתכן</h2>
            <p className="mut" style={{ margin: 0, fontSize: 15 }}>{datesOk ? `זמינות לתאריכים ${heDate(pickup)} עד ${heDate(ret)}` : "בחרי קודם תאריך, ואז תראי כמה פנוי מכל פריט"}{loading && " · מעדכן…"}</p></div>
        </div>
        <nav aria-label="קטגוריות" className="chipnav" style={{ position: "sticky", top: 58, zIndex: 5, padding: "10px 0", background: "rgba(11,15,62,.9)", backdropFilter: "blur(8px)" }}>
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}>{c}</button>)}
        </nav>
        {err && <p className="err">{err}</p>}
        {bundles.length > 0 && <>
          <div className="sechead" style={{ ["--c" as any]: "#ffc83d" }}><span className="num">★</span><div><h2>חבילות משתלמות</h2><p className="mut" style={{ margin: 0 }}>הכול מוכן מראש. בוחרים חבילה ונדלקים</p></div></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 520px), 1fr))", gap: 22 }}>
            {bundles.map((p, i) => {
              const q = cart[p.id] || 0, av = p.available, none = av === 0;
              return (
                <article key={p.id} className="bcard" style={{ ["--c" as any]: ["#c6ff3d", "#4fe3ff", "#ff4fb8", "#ffc83d"][i % 4], opacity: none && !q ? 0.55 : 1 }}>
                  <Thumb p={p} />
                  <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <h3 style={{ margin: 0, fontSize: 28 }}>{p.name}</h3>
                      <span className="bprice">₪{p.price}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 15 }}><span className="inc">בחבילה: </span>{(p.parts || []).map((x) => `${x.qty > 1 ? x.qty + " " : ""}${x.name}`).join(" · ")}</p>
                    <p className="mut" style={{ margin: 0, fontSize: 14 }}>{p.description}</p>
                    {av !== null && <span className="ctag" style={{ alignSelf: "flex-start", ["--c" as any]: none ? "#ff6b7a" : undefined }}>{none ? "לא פנוי בתאריכים האלה" : `פנוי בתאריכים שבחרת${av > 1 ? ` (${av})` : ""}`}</span>}
                    {q === 0 ? <button className="btn pri" style={{ alignSelf: "flex-start", marginTop: "auto" }} disabled={!datesOk || none} onClick={() => setQty(p, 1)}>{datesOk ? "להזמנת החבילה ←" : "בחרי תאריך קודם"}</button>
                      : <div className="row" style={{ gap: 8, marginTop: "auto" }}><b>בהזמנה ×{q}</b><button className="btn sm" onClick={() => setQty(p, q - 1)}>הסרה</button>
                          <button className="btn sm" disabled={av !== null && q >= av} onClick={() => setQty(p, q + 1)}>+</button></div>}
                  </div>
                </article>);
            })}
          </div>
          {shown.length > 0 && <div className="sechead" style={{ ["--c" as any]: "#4fe3ff" }}><span className="num">✦</span><div><h2>פריטים בודדים</h2><p className="mut" style={{ margin: 0 }}>בוחרים בדיוק מה צריך, בכמות שצריך</p></div></div>}
        </>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 20, marginTop: 12 }}>
          {shown.map((p) => {
            const q = cart[p.id] || 0, av = p.available, none = av === 0;
            return (
              <article key={p.id} className="pcard" style={{ opacity: none && !q ? 0.5 : 1 }}>
                <div className="ph">
                  <Thumb p={p} />
                  <span className="tag" style={{ top: 12, right: 12, background: "rgba(7,8,15,.7)", color: "var(--acc)" }}>{p.code}</span>
                  {p.kind === "sale" && <span className="tag" style={{ top: 12, left: 12, background: "#ff5fd7", color: "#fff" }}>נשאר אצלכן</span>}
                  <span className="pricebub"><span><b>₪{p.price}</b><br /><span>{p.kind === "sale" ? "לקנייה" : p.unit === "יחידה" ? (p.price < 5 ? "ליחידה" : "להשכרה") : "ל" + p.unit.replace(/^סט של.*/, "סט").replace(/^חבילה של.*/, "חבילה")}</span></span></span>
                  {av !== null && <span className="tag" style={{ bottom: 12, left: 12, background: none ? "rgba(255,107,122,.9)" : "rgba(198,255,61,.92)", color: "#07080f" }}>{none ? "תפוס בתאריכים" : `פנוי: ${av}`}</span>}
                </div>
                <div style={{ padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <h3 style={{ margin: 0, fontFamily: "Rubik", fontWeight: 700, fontSize: 18, lineHeight: 1.3 }}>{p.name}</h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--soft)", flex: 1 }}>{p.description}</p>
                  <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
                    <span><span className="price">{money(p.price)}</span> <span className="mut" style={{ fontSize: 13 }}>/ {p.unit}</span></span>
                    {av === null && <span className="mut" style={{ fontSize: 13 }}>במלאי: {p.stock}</span>}
                  </div>
                  {q === 0 ? (
                    <button className="btn pri" disabled={!datesOk || none} onClick={() => setQty(p, 1)}>{datesOk ? "+ הוספה להזמנה" : "בחרי תאריך קודם"}</button>
                  ) : (
                    <div className="row" style={{ gap: 6, justifyContent: "space-between", flexWrap: "nowrap" }}>
                      <button className="btn sm" aria-label="פחות" onClick={() => setQty(p, q - 1)}>−</button>
                      <input aria-label={`כמות ${p.name}`} inputMode="numeric" value={q} onChange={(e) => setQty(p, +e.target.value.replace(/\D/g, "") || 0)}
                        style={{ textAlign: "center", minHeight: 40, borderColor: "var(--acc)", boxShadow: "0 0 12px rgba(198,255,61,.25)" }} />
                      <button className="btn sm" aria-label="עוד" disabled={av !== null && q >= av} onClick={() => setQty(p, q + 1)}>+</button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {s && <footer style={{ marginTop: 60, padding: "26px 0 10px", borderTop: "1px solid rgba(255,255,255,.08)", textAlign: "center", fontSize: 14 }} className="mut">
          <div className="logo" style={{ fontSize: 24 }}>{s.business_name}</div>
          <p style={{ margin: "8px 0" }}>מינימום הזמנה {money(s.min_order)} · פיקדון {money(s.deposit)} שמוחזר אחרי בדיקת הציוד · סוללות כלולות</p>
          <p style={{ margin: "0 0 8px" }}>📍 {s.area}{s.pickup_hours && ` · איסוף והחזרה ${s.pickup_hours}`}</p>
          <p style={{ margin: 0 }}><span dir="ltr">{s.phone}</span> · <a href={`mailto:${s.email}`}>{s.email}</a></p>
          <div style={{ marginTop: 14 }}><a href="/admin" className="mut" style={{ fontSize: 12 }}>כניסת מנהלת</a></div>
        </footer>}
      </main>

      {count > 0 && !checkout && (
        <div className="cartbar noprint">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div><b style={{ fontSize: 17 }}>{count} פריטים · <span className="price" style={{ fontSize: 20 }}>{money(subtotal)}</span></b>
              {s && subtotal < s.min_order && <div className="mut" style={{ fontSize: 13 }}>חסרים {money(s.min_order - subtotal)} למינימום הזמנה</div>}</div>
            <button className="btn pri" onClick={() => setCheckout(true)} disabled={!datesOk}>להשלמת ההזמנה ←</button>
          </div>
        </div>
      )}

      {checkout && s && <Checkout s={s} me={me} onLogin={() => setLogin(true)} lines={lines} subtotal={subtotal} over={over.map((l) => l.p.name)} event={event} pickup={pickup} ret={ret}
        onClose={() => setCheckout(false)} setQty={setQty} onDone={(token) => { try { localStorage.removeItem("cart"); } catch {} location.href = "/order/" + token; }} />}
      {login && <Login googleId={googleId} onClose={() => setLogin(false)} onIn={() => { setLogin(false); loadMe(); }} />}
    </div>
  );
}

const LED_COLORS = ["#ff5fd7", "#4fe3ff", "#c6ff3d", "#ffc83d", "#a77bff"];
function Leds() {
  const n = 28;
  return (
    <div className="leds" aria-hidden>
      <svg viewBox="0 0 1000 70" preserveAspectRatio="none">
        <path d={"M0 6 " + Array.from({ length: 5 }, (_, i) => `Q ${i * 200 + 100} 52 ${i * 200 + 200} 6`).join(" ")} fill="none" stroke="#3a3e58" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5) / n, t = (x * 5) % 1, y = 6 + 92 * t * (1 - t);
        return <span key={i} className="bulb" style={{ left: `${x * 100}%`, top: `calc(${(y / 70) * 100}% + 3px)`, ["--c" as any]: LED_COLORS[i % LED_COLORS.length], animationDelay: `${(i * 0.37) % 2.4}s` }} />;
      })}
    </div>
  );
}

type Me = { id: number; email: string; name: string; phone: string; institution: string };

function AccountMenu({ me, onOut }: { me: Me; onOut: () => void }) {
  return (
    <div className="row" style={{ gap: 6 }}>
      <span className="chip" title={me.email}>👤 {me.name || me.email}</span>
      <button className="btn sm" onClick={async () => { await fetch("/api/auth/me", { method: "DELETE" }); onOut(); }}>יציאה</button>
    </div>
  );
}

declare global { interface Window { google?: any } }

function Login({ googleId, onClose, onIn }: { googleId: string | null; onClose: () => void; onIn: () => void }) {
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const post = async (url: string, body: any) => {
    setBusy(true); setErr("");
    try { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); const d = await r.json();
      if (!r.ok) throw new Error(d.error || "שגיאה"); return true; } catch (e: any) { setErr(e.message); return false; } finally { setBusy(false); }
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  useEffect(() => {
    if (!googleId) return;
    const init = () => {
      window.google.accounts.id.initialize({ client_id: googleId, callback: async (r: any) => { if (await post("/api/auth/google", { credential: r.credential })) onIn(); } });
      window.google.accounts.id.renderButton(document.getElementById("gbtn"), { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", locale: "he", width: 300 });
    };
    if (window.google?.accounts) return init();
    const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = init;
    sc.onerror = () => setErr("לא הצלחנו לטעון את הכניסה עם Google. אפשר להיכנס עם קוד במייל.");
    document.head.appendChild(sc);
  }, [googleId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="lg" onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(3,4,10,.8)", display: "grid", placeItems: "center", padding: 16 }}>
      <div className="glass neon-border" style={{ width: "min(420px, 100%)", padding: 26, display: "grid", gap: 14, background: "#0f1124" }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 id="lg" className="neon" style={{ margin: 0, fontSize: 28, ["--c" as any]: "#ff5fd7" }}>התחברות</h2>
          <button className="btn sm" onClick={onClose} aria-label="סגירה">✕</button>
        </div>
        <p className="mut" style={{ margin: 0, fontSize: 15 }}>אחרי שמתחברים, הפרטים שלך נשמרים ומתמלאים לבד בהזמנה הבאה.</p>
        {googleId && <><div id="gbtn" style={{ display: "flex", justifyContent: "center", minHeight: 44 }} />
          <div className="row mut" style={{ gap: 10, fontSize: 13 }}><hr style={{ flex: 1, borderColor: "var(--line)" }} />או עם קוד במייל<hr style={{ flex: 1, borderColor: "var(--line)" }} /></div></>}
        {!sent ? (
          <form onSubmit={async (e) => { e.preventDefault(); if (await post("/api/auth/code", { email })) setSent(true); }} style={{ display: "grid", gap: 10 }}>
            <label className="f">מייל<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" style={{ textAlign: "right" }} /></label>
            <button className="btn pri" disabled={busy || !email}>{busy ? "שולחת…" : "שלחו לי קוד"}</button>
          </form>
        ) : (
          <form onSubmit={async (e) => { e.preventDefault(); if (await post("/api/auth/verify", { email, code })) onIn(); }} style={{ display: "grid", gap: 10 }}>
            <p style={{ margin: 0 }}>שלחנו קוד בן 6 ספרות ל־<b dir="ltr">{email}</b>. כדאי לבדוק גם בספאם.</p>
            <label className="f">קוד אימות<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              dir="ltr" style={{ textAlign: "center", fontSize: 26, letterSpacing: 10, fontFamily: "monospace" }} autoFocus /></label>
            <button className="btn pri" disabled={busy || code.length !== 6}>{busy ? "בודקת…" : "כניסה"}</button>
            <div className="row" style={{ justifyContent: "space-between", fontSize: 14 }}>
              <button type="button" className="btn sm" onClick={() => { setSent(false); setCode(""); setErr(""); }}>מייל אחר</button>
              <button type="button" className="btn sm" disabled={busy} onClick={() => post("/api/auth/code", { email })}>שליחה חוזרת</button>
            </div>
          </form>
        )}
        {err && <p className="err" style={{ margin: 0 }} role="alert">{err}</p>}
      </div>
    </div>
  );
}

function Checkout({ s, me, onLogin, lines, subtotal, over, event, pickup, ret, onClose, onDone, setQty }: {
  s: S; me: Me | null; onLogin: () => void; lines: { p: P; q: number }[]; subtotal: number; over: string[]; event: string; pickup: string; ret: string;
  onClose: () => void; onDone: (t: string) => void; setQty: (p: P, q: number) => void;
}) {
  const [f, setF] = useState({ customer_name: me?.name || "", institution: me?.institution || "", phone: me?.phone || "", email: me?.email || "", pickup_method: "self", pickup_time: "", address: "", notes: "", payment_method: s.bit_enabled ? "bit" : "on_pickup", signed_name: "", agree: false });
  const [signature, setSignature] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  // Fills in the saved details when the customer signs in while ordering.
  useEffect(() => {
    if (me) setF((x) => ({ ...x, customer_name: x.customer_name || me.name, institution: x.institution || me.institution, phone: x.phone || me.phone, email: x.email || me.email }));
  }, [me]);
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
        <div className="glass neon-border" style={{ padding: "22px clamp(16px, 4vw, 32px)", display: "flex", flexDirection: "column", gap: 22, background: "#0f1124" }}>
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
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 19 }}>פרטים</h3>
              {!me && <button type="button" className="btn sm pink" onClick={onLogin}>יש לך חשבון? התחברות למילוי אוטומטי</button>}
            </div>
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
