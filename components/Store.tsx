"use client";
import Icon from "@/components/Icon";
import { BrandMark } from "./SiteHeader";
import { useEffect, useMemo, useRef, useState } from "react";
import Signature from "./Signature";
import { hrefForCat } from "@/lib/cats";
import { readJson, foreignReply } from "@/lib/readJson";
import { openCart, announceAdded } from "@/lib/cart";
import Link from "next/link";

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

export default function Store({ category }: { category?: string }) {
  const today = iso(new Date());
  const [s, setS] = useState<S | null>(null);
  const [products, setProducts] = useState<P[]>([]);
  const [err, setErr] = useState("");
  const [event, setEvent] = useState("");
  const [pickup, setPickup] = useState("");
  const [ret, setRet] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const cat = category || "הכול";
  const [checkout, setCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dateNote, setDateNote] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [googleId, setGoogleId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const loadMe = () => fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.customer); setGoogleId(d.google_client_id); window.dispatchEvent(new Event("auth")); }).catch(() => {});
  useEffect(() => { loadMe(); }, []);

  const datesOk = !!(event && pickup && ret && pickup <= event && event <= ret && pickup >= today);

  // The cart is shared with the side cart through localStorage; `saved` stops the two from echoing each other.
  const saved = useRef<string | null>(null);
  useEffect(() => {
    const pull = () => { try { const raw = localStorage.getItem("cart") || "{}"; if (raw === saved.current) return; saved.current = raw; const c = JSON.parse(raw); setCart(c && typeof c === "object" ? c : {}); } catch {} };
    pull();
    window.addEventListener("cart", pull);
    return () => window.removeEventListener("cart", pull);
  }, []);
  useEffect(() => {
    if (saved.current === null) return; // not loaded yet
    const raw = JSON.stringify(cart);
    if (raw === saved.current) return;
    saved.current = raw;
    try { localStorage.setItem("cart", raw); window.dispatchEvent(new Event("cart")); } catch {}
  }, [cart]);

  // The chosen dates are kept while moving between catalog pages.
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("dates") || "null"); if (d?.event && d.event >= today) { setEvent(d.event); setPickup(d.pickup); setRet(d.ret); } } catch {} }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { if (event) localStorage.setItem("dates", JSON.stringify({ event, pickup, ret })); } catch {} }, [event, pickup, ret]);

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
  const add = (p: P) => { setQty(p, 1); announceAdded(p.name); };

  const startCheckout = useRef<() => void>(() => {});
  startCheckout.current = () => {
    if (!count) return;
    if (datesOk) { setCheckout(true); return; }
    setDateNote(true);
    document.getElementById("dates")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  useEffect(() => {
    (window as any).__shop = true;
    const h = () => startCheckout.current();
    window.addEventListener("open-checkout", h);
    return () => { (window as any).__shop = false; window.removeEventListener("open-checkout", h); };
  }, []);
  const wantCheckout = useRef(typeof window !== "undefined" && new URLSearchParams(location.search).has("checkout"));
  useEffect(() => {
    if (!wantCheckout.current || !s || !products.length) return;
    wantCheckout.current = false;
    history.replaceState(null, "", location.pathname);
    startCheckout.current();
  }, [s, products.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s && err) return <div className="wrap" style={{ paddingTop: 40 }}><p className="err">{err}</p></div>;

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="wrap" style={{ marginTop: -26, position: "relative", zIndex: 2 }}>
        <section id="dates" aria-labelledby="dates-h" className="card" style={{ padding: "20px 22px 22px", scrollMarginTop: 90 }}>
          <div className="row" style={{ gap: 12, marginBottom: 14 }}>
            <span className="step">1</span>
            <div><h2 id="dates-h" style={{ margin: 0, fontSize: 24 }}>מתי האירוע?</h2>
              <p className="mut" style={{ margin: 0, fontSize: 15 }}>לפי התאריכים תראי כמה פנוי מכל פריט. את האיסוף וההחזרה אפשר לשנות.</p></div>
          </div>
          <div className="grid2">
            <label className="f">תאריך האירוע<input type="date" min={today} value={event} onChange={(e) => pickEvent(e.target.value)} /></label>
            <label className="f">איסוף הציוד<input type="date" min={today} max={event || undefined} value={pickup} onChange={(e) => setPickup(e.target.value)} disabled={!event} /></label>
            <label className="f">החזרת הציוד<input type="date" min={event || today} value={ret} onChange={(e) => setRet(e.target.value)} disabled={!event} /></label>
          </div>
          {dateNote && !datesOk && !event && <p className="err" style={{ marginBottom: 0 }}>כדי להמשיך להזמנה, בחרי את תאריך האירוע.</p>}
          {dateNote && datesOk && <div className="row" style={{ marginTop: 12 }}><button className="btn pri" onClick={() => { setDateNote(false); setCheckout(true); }}>המשך להזמנה</button></div>}
          {event && !datesOk && <p className="err" style={{ marginBottom: 0 }}>האיסוף צריך להיות היום או אחר כך, לפני האירוע או בו ביום, וההחזרה ביום האירוע או אחריו.</p>}
        </section>
      </div>

      <main className="wrap" style={{ paddingTop: 30 }}>
        <div className="row" style={{ gap: 12, marginBottom: 6 }}>
          <span className="step" style={{ ["--c" as any]: "var(--purple)" }}>2</span>
          <div><h2 style={{ margin: 0, fontSize: 24 }}>בוחרים פריטים או חבילה</h2>
            <p className="mut" style={{ margin: 0, fontSize: 15 }}>{datesOk ? `זמינות לתאריכים ${heDate(pickup)} עד ${heDate(ret)}` : "אפשר להוסיף לסל כבר עכשיו. אחרי שתבחרי תאריך יופיע כמה פנוי מכל פריט"}{loading && " · מעדכן…"}</p></div>
        </div>
        <nav aria-label="קטגוריות" className="chipnav">
          {cats.map((c) => <a key={c} href={hrefForCat(c)} aria-current={cat === c ? "page" : undefined}>{c}</a>)}
        </nav>
        {err && <p className="err">{err}</p>}

        {bundles.length > 0 && <>
          <h3 style={{ fontSize: 26, margin: "18px 0 14px" }}>חבילות משתלמות</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 520px), 1fr))", gap: 20 }}>
            {bundles.map((p, i) => {
              const q = cart[p.id] || 0, av = p.available, none = av === 0;
              return (
                <article key={p.id} className="bcard" style={{ opacity: none && !q ? 0.6 : 1, ["--c" as any]: ["#c6ff3d", "#4fe3ff", "#ff4fb8", "#ffc83d"][i % 4] }}>
                  <div className="media">{p.image && <img src={p.image} alt={p.name} loading="lazy" />}
                    <span className="ribbon">{p.code === "P6" ? "הכי משתלם" : "חבילה"}</span></div>
                  <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 9 }}>
                    <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <h3 style={{ margin: 0, fontSize: 26 }}><Link href={`/product/${p.code}`}>{p.name}</Link></h3>
                      <span className="bprice">₪{p.price}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 15 }}><span className="inc">בחבילה: </span>{(p.parts || []).map((x) => `${x.qty > 1 ? x.qty + " " : ""}${x.name}`).join(" · ")}</p>
                    <p className="mut" style={{ margin: 0, fontSize: 14 }}>{p.description}</p>
                    {av !== null && <span className={"ctag" + (none ? " no" : "")} style={{ alignSelf: "flex-start" }}>{none ? "לא פנוי בתאריכים האלה" : "פנוי בתאריכים שבחרת"}</span>}
                    <div style={{ marginTop: "auto", paddingTop: 4 }}>
                      {q === 0 ? <button className="btn pri addbtn" disabled={none} onClick={() => add(p)}><Icon name="bag" size={18} /> הוספה לסל</button>
                        : <div className="incart"><span className="incart-l"><Icon name="check" size={16} /> בסל</span>
                            <div className="stepper"><button onClick={() => setQty(p, q - 1)} aria-label="פחות">−</button><span>{q}</span>
                              <button disabled={q >= (av ?? p.stock)} onClick={() => setQty(p, q + 1)} aria-label="עוד">+</button></div></div>}
                    </div>
                  </div>
                </article>);
            })}
          </div>
          {shown.length > 0 && <h3 style={{ fontSize: 26, margin: "34px 0 14px" }}>פריטים בודדים</h3>}
        </>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20, marginTop: bundles.length ? 0 : 14 }}>
          {shown.map((p) => {
            const soon = !(p.price > 0);
            const q = cart[p.id] || 0, av = p.available, none = !soon && av === 0;
            const per = p.kind === "sale" ? "לקנייה" : p.unit === "יחידה" ? (p.price < 5 ? "ליחידה" : "להשכרה") : "ל" + p.unit.replace(/^סט של.*/, "סט").replace(/^חבילה של.*/, "חבילה");
            return (
              <article key={p.id} className="pcard" style={{ opacity: none && !q ? 0.6 : 1 }}>
                <Link href={`/product/${p.code}`} className="ph" aria-label={p.name}>
                  <Thumb p={p} />
                  {p.kind === "sale" && <span className="tag sale">נשאר אצלכן</span>}
                  {none && <span className="tag busy">תפוס בתאריכים האלה</span>}
                </Link>
                <div className="pbody">
                  <h3><Link href={`/product/${p.code}`}>{p.name}</Link></h3>
                  <p className="pdesc">{p.description}</p>
                  <div className="pmeta">
                    {soon ? <span className="soon">המחיר בקרוב</span> : <span className="pprice">₪{p.price}<small> {per}</small></span>}
                    {soon ? <span className="tag-new">חדש</span> : av !== null ? (!none && <span className="avail">פנוי: {av}</span>) : <span className="avail mut">{p.unit}</span>}
                  </div>
                  {soon ? (
                    <a className="btn addbtn ask" href={`/contact?about=${encodeURIComponent(p.name)}`}><Icon name="chat" size={18} /> לבירור מחיר</a>
                  ) : q === 0 ? (
                    <button className="btn pri addbtn" disabled={none} onClick={() => add(p)}><Icon name="bag" size={18} /> הוספה לסל</button>
                  ) : (
                    <div className="incart">
                      <span className="incart-l"><Icon name="check" size={16} /> בסל</span>
                      <div className="stepper">
                        <button aria-label="פחות" onClick={() => setQty(p, q - 1)}>−</button>
                        <input aria-label={`כמות ${p.name}`} inputMode="numeric" value={q} onChange={(e) => setQty(p, +e.target.value.replace(/\D/g, "") || 0)} />
                        <button aria-label="עוד" disabled={q >= (av ?? p.stock)} onClick={() => setQty(p, q + 1)}>+</button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div id="cart" />
      </main>

      {checkout && s && <Checkout s={s} me={me} onLogin={() => setLogin(true)} lines={lines} subtotal={subtotal} over={over.map((l) => l.p.name)} event={event} pickup={pickup} ret={ret}
        onClose={() => setCheckout(false)} setQty={setQty} onDone={(token) => { try { localStorage.removeItem("cart"); window.dispatchEvent(new Event("cart")); } catch {} location.href = "/order/" + token; }} />}
      {login && <Login googleId={googleId} onClose={() => setLogin(false)} onIn={() => { setLogin(false); loadMe(); }} />}
    </div>
  );
}

export type Me = { id: number; email: string; name: string; phone: string; institution: string };

declare global { interface Window { google?: any } }

export function Login({ googleId, onClose, onIn }: { googleId: string | null; onClose: () => void; onIn: () => void }) {
  type Mode = "in" | "up" | "reset";
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState(""), [pw, setPw] = useState(""), [pw2, setPw2] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [info, setInfo] = useState("");
  const go = (m: Mode) => { setMode(m); setErr(""); setInfo(""); setSent(false); setCode(""); };
  const post = async (url: string, body: any) => {
    setBusy(true); setErr("");
    try { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); const d = await readJson(r);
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
      const el = document.getElementById("gbtn");
      if (el) window.google.accounts.id.renderButton(el, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", locale: "he", width: 320 });
    };
    if (window.google?.accounts) return init();
    const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true; sc.onload = init;
    sc.onerror = () => setErr("לא הצלחנו לטעון את הכניסה עם Google. אפשר להיכנס עם מייל וסיסמה.");
    document.head.appendChild(sc);
  }, [googleId, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendCode = async () => { if (await post("/api/auth/code", { email })) { setSent(true); setInfo(`שלחנו קוד בן 6 ספרות ל־${email}. כדאי לבדוק גם בספאם.`); } };
  const title = mode === "in" ? "כניסה" : mode === "up" ? "הרשמה" : "איפוס סיסמה";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="lg" onClick={(e) => e.target === e.currentTarget && onClose()} className="modal-back">
      <div className="glass auth">
        <button className="auth-x" onClick={onClose} aria-label="סגירה"><Icon name="x" /></button>
        <div className="auth-head">
          <BrandMark size={52} />
          <h2 id="lg">{title}</h2>
          <p className="mut">{mode === "in" ? "ברוכה השבה! הפרטים שלך יתמלאו לבד בהזמנה." : mode === "up" ? "פותחים חשבון בדקה, ורואים את כל ההזמנות במקום אחד." : "נשלח קוד למייל, ותבחרי סיסמה חדשה."}</p>
        </div>
        {mode !== "reset" && <div className="seg" role="tablist" aria-label="כניסה או הרשמה">
          <button role="tab" aria-selected={mode === "in"} onClick={() => go("in")}>כניסה</button>
          <button role="tab" aria-selected={mode === "up"} onClick={() => go("up")}>הרשמה</button>
        </div>}

        {googleId && mode !== "reset" && <><div id="gbtn" style={{ display: "flex", justifyContent: "center", minHeight: 44 }} /><div className="or"><span>או עם מייל</span></div></>}

        {mode === "in" ? (
          <form onSubmit={async (e) => { e.preventDefault(); if (await post("/api/auth/login", { login: email, password: pw })) onIn(); }} className="auth-form">
            <label className="f">מייל או שם משתמש<div className="field"><Icon name="mail" size={18} /><input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" dir="ltr" placeholder="name@example.com" /></div></label>
            <label className="f"><span className="row" style={{ justifyContent: "space-between" }}>סיסמה<button type="button" className="linkbtn" onClick={() => go("reset")}>שכחתי סיסמה</button></span>
              <div className="field"><Icon name="lock" size={18} /><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></div></label>
            <button className="btn pri" disabled={busy || !email || !pw}>{busy ? "נכנסת…" : "כניסה"}</button>
            <p className="mut" style={{ margin: 0, textAlign: "center", fontSize: 14 }}>עוד אין לך חשבון? <button type="button" className="linkbtn" onClick={() => go("up")}>להרשמה</button></p>
          </form>
        ) : (
          <form onSubmit={async (e) => { e.preventDefault();
              if (!sent) return sendCode();
              if (pw !== pw2) return setErr("הסיסמאות לא זהות");
              if (await post("/api/auth/verify", { email, code, password: pw })) onIn(); }} className="auth-form">
            <label className="f">מייל<div className="field"><Icon name="mail" size={18} /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" dir="ltr" placeholder="name@example.com" disabled={sent} /></div></label>
            {sent && <>
              {info && <p className="ok" style={{ margin: 0, fontSize: 14 }}>{info}</p>}
              <label className="f">קוד אימות מהמייל<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                dir="ltr" className="otp" autoFocus /></label>
              <label className="f">{mode === "up" ? "בחרי סיסמה" : "סיסמה חדשה"} <span className="mut" style={{ fontWeight: 400 }}>(8 תווים לפחות, אותיות וספרות)</span>
                <div className="field"><Icon name="lock" size={18} /><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></div></label>
              <label className="f">הסיסמה שוב<div className="field"><Icon name="lock" size={18} /><input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></div></label>
            </>}
            <button className="btn pri" disabled={busy || !email || (sent && (code.length !== 6 || !pw || !pw2))}>
              {busy ? "רגע…" : !sent ? "שליחת קוד אימות למייל" : mode === "up" ? "יצירת החשבון" : "שמירת הסיסמה וכניסה"}</button>
            {sent && <div className="row" style={{ justifyContent: "space-between", fontSize: 14 }}>
              <button type="button" className="linkbtn" onClick={() => { setSent(false); setCode(""); setInfo(""); }}>שינוי מייל</button>
              <button type="button" className="linkbtn" disabled={busy} onClick={sendCode}>שליחת קוד שוב</button></div>}
            {mode === "reset" && <p style={{ margin: 0, textAlign: "center", fontSize: 14 }}><button type="button" className="linkbtn" onClick={() => go("in")}>חזרה לכניסה</button></p>}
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

  const keyRef = useRef("");
  const submit = async () => {
    setBusy(true); setErr("");
    // One key per order: a repeated submit never makes a second order, and a lost reply can be looked up.
    if (!keyRef.current) keyRef.current = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9_-]/g, "");
    const key = keyRef.current;
    const lookup = async () => {
      for (let i = 0; i < 4; i++) {
        await new Promise((r) => setTimeout(r, 1500 + i * 1500));
        try { const d = await (await fetch(`/api/orders?key=${key}`, { cache: "no-store" })).json(); if (d.token) return d.token as string; } catch {}
      }
      return null;
    };
    try {
      let r: Response | null = null;
      try {
        r = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...f, signature_path: signature, client_key: key, event_date: event, pickup_date: pickup, return_date: ret, items: lines.map((l) => ({ id: l.p.id, qty: l.q })) }) });
      } catch {}
      let d: any = null, text = "";
      if (r) { text = await r.text(); try { d = JSON.parse(text); } catch {} }
      if (d && r?.ok && d.token) return onDone(d.token);
      if (d?.error) throw new Error(d.error);
      // No proper reply (network or server hiccup): check whether the order was saved anyway.
      const token = await lookup();
      if (token) return onDone(token);
      throw new Error(`${r ? foreignReply(r, text) : "אין חיבור לאתר."} ההזמנה לא נשמרה. אפשר ללחוץ שוב על "שליחת ההזמנה" – לא תיווצר הזמנה כפולה.`);
    } catch (e: any) { setErr(e.message || "שגיאה"); setBusy(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="co" style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(18,22,74,.55)", overflowY: "auto" }}>
      <div className="wrap" style={{ maxWidth: 860, padding: "24px 16px 60px" }}>
        <div className="glass neon-border" style={{ padding: "22px clamp(16px, 4vw, 32px)", display: "flex", flexDirection: "column", gap: 22 }}>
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
