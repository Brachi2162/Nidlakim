"use client";
import { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";
import { readCart, writeCart, type Cart } from "@/lib/cart";

type Item = { id: number; code: string; name: string; price: number; image: string; unit: string; stock: number; available: number | null; kind: string };
const money = (n: number) => "₪" + n.toLocaleString("he-IL", { maximumFractionDigits: 2 });
const heDate = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("he-IL", { day: "numeric", month: "numeric", year: "2-digit" });

// The side cart: opens from the bag button on every page.
export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState<Cart>({});
  const [items, setItems] = useState<Map<number, Item>>(new Map());
  const [minOrder, setMinOrder] = useState(0);
  const [dates, setDates] = useState<{ event: string; pickup: string; ret: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => {
    const t = (e: Event) => setToast((e as CustomEvent).detail || "");
    window.addEventListener("cart-added", t);
    return () => window.removeEventListener("cart-added", t);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3500); return () => clearTimeout(t); }, [toast]);

  const load = useCallback(() => {
    setCart(readCart());
    let d: any = null; try { d = JSON.parse(localStorage.getItem("dates") || "null"); } catch {}
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
    const ok = d?.event && d.event >= today && d.pickup && d.ret;
    setDates(ok ? d : null);
    setLoading(true);
    fetch("/api/catalog" + (ok ? `?from=${d.pickup}&to=${d.ret}` : "")).then((r) => r.json())
      .then((x) => { setItems(new Map((x.products || []).map((p: Item) => [p.id, p]))); setMinOrder(+x.settings?.min_order || 0); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const show = () => { load(); setOpen(true); };
    const sync = () => setCart(readCart());
    window.addEventListener("open-cart", show); window.addEventListener("cart", sync);
    return () => { window.removeEventListener("open-cart", show); window.removeEventListener("cart", sync); };
  }, [load]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);

  const set = (id: number, q: number) => {
    const it = items.get(id); const max = it ? (it.available ?? it.stock) : 99;
    const n = { ...cart }; q = Math.max(0, Math.min(q, max)); if (q) n[id] = q; else delete n[id];
    setCart(n); writeCart(n);
  };
  const lines = Object.entries(cart).map(([id, q]) => ({ it: items.get(+id), id: +id, q })).filter((l) => l.q > 0);
  const known = lines.filter((l) => l.it);
  const subtotal = known.reduce((t, l) => t + l.it!.price * l.q, 0);
  const short = minOrder > 0 && subtotal < minOrder;
  const go = () => {
    setOpen(false);
    if ((window as any).__shop) window.dispatchEvent(new Event("open-checkout"));
    else location.href = "/shop?checkout=1";
  };

  const count = Object.values(cart).reduce((t, q) => t + (+q || 0), 0);
  if (!open) return toast ? (
    <div className="toast noprint" role="status">
      <Icon name="check" size={18} /><span><b>{toast}</b> נוסף לסל</span>
      <button className="btn sm" onClick={() => { setToast(""); load(); setOpen(true); }}>לסל ({count})</button>
    </div>
  ) : null;
  return (
    <div className="drawer-back" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-h">
        <div className="drawer-head">
          <h2 id="cart-h"><Icon name="bag" size={22} /> הסל שלי</h2>
          <button className="iconbtn" onClick={() => setOpen(false)} aria-label="סגירת הסל"><Icon name="x" /></button>
        </div>
        <div className="drawer-dates">
          <Icon name="calendar" size={18} />
          {dates ? <span>אירוע ב־{heDate(dates.event)} · איסוף {heDate(dates.pickup)} · החזרה {heDate(dates.ret)}</span> : <span>עוד לא נבחר תאריך לאירוע</span>}
          <a href="/shop#dates" onClick={() => setOpen(false)}>{dates ? "שינוי" : "בחירה"}</a>
        </div>
        <div className="drawer-body">
          {!lines.length && <div className="drawer-empty"><Icon name="bag" size={40} /><p>הסל ריק</p><a className="btn pri" href="/shop" onClick={() => setOpen(false)}>לקטלוג</a></div>}
          {lines.length > 0 && loading && !known.length && <p className="mut">טוען…</p>}
          {known.map(({ it, id, q }) => {
            const over = it!.available !== null && q > it!.available!;
            return (
              <div key={id} className="cline">
                <div className="cthumb">{it!.image ? <img src={it!.image} alt="" /> : <span>{it!.code}</span>}</div>
                <div className="cinfo">
                  <b>{it!.name}</b>
                  <span className="mut">{money(it!.price)} {it!.kind === "sale" ? "לקנייה" : "להשכרה"}</span>
                  {over && <span className="cwarn">פנויים רק {it!.available} בתאריכים שבחרת</span>}
                  <div className="stepper sm">
                    <button onClick={() => set(id, q - 1)} aria-label="פחות">−</button>
                    <span aria-live="polite">{q}</span>
                    <button onClick={() => set(id, q + 1)} disabled={q >= (it!.available ?? it!.stock)} aria-label="עוד">+</button>
                  </div>
                </div>
                <div className="cprice">
                  <b>{money(it!.price * q)}</b>
                  <button className="linkbtn" onClick={() => set(id, 0)}>הסרה</button>
                </div>
              </div>
            );
          })}
        </div>
        {lines.length > 0 && (
          <div className="drawer-foot">
            <div className="row" style={{ justifyContent: "space-between" }}><span>סכום ביניים</span><b className="ctotal">{money(subtotal)}</b></div>
            {short && <p className="mut" style={{ margin: 0, fontSize: 13.5 }}>חסרים {money(minOrder - subtotal)} למינימום הזמנה של {money(minOrder)}</p>}
            <p className="mut" style={{ margin: 0, fontSize: 13 }}>משלוח ופיקדון יחושבו בשלב הבא.</p>
            <button className="btn pri big" disabled={short} onClick={go}>המשך להזמנה</button>
            <button className="btn" onClick={() => setOpen(false)}>להמשיך לבחור</button>
          </div>
        )}
      </aside>
    </div>
  );
}
