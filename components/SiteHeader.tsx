"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const NAV = [["/", "ראשי"], ["/shop", "קטלוג והזמנה"], ["/packages", "חבילות"], ["/how", "איך זה עובד"], ["/catalog", "הקטלוג להורדה"], ["/contact", "צור קשר"]] as const;

export default function SiteHeader({ phone, area }: { phone: string; area: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [me, setMe] = useState<{ name: string; username: string | null; email: string } | null>(null);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const read = () => { try { const c = JSON.parse(localStorage.getItem("cart") || "{}"); setCount(Object.values(c).reduce((t: number, q: any) => t + (+q || 0), 0) as number); } catch {} };
    read();
    window.addEventListener("cart", read); window.addEventListener("storage", read);
    const who = () => fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.customer); setAdmin(!!d.is_admin); }).catch(() => {});
    who(); window.addEventListener("auth", who);
    return () => { window.removeEventListener("cart", read); window.removeEventListener("storage", read); window.removeEventListener("auth", who); };
  }, []);
  useEffect(() => setOpen(false), [path]);

  const cur = (href: string) => ((href === "/" ? path === "/" : path === href || path.startsWith(href + "/")) ? "page" : undefined);
  return (
    <>
      <div className="topstrip"><div className="in">
        <span>✨ סוללות כלולות בכל הזמנה</span><span>📍 {area}</span><a href={`tel:${phone.replace(/\D/g, "")}`}>📞 <span dir="ltr">{phone}</span></a>
      </div></div>
      <header className="site-head">
        <div className="wrap">
          <div className="in">
            <a href="/" className="brand" aria-label="נדלקים! דף הבית">
              <span className="mark" aria-hidden>🎀</span>
              <span><b>נדלקים!</b><small>השכרת אביזרי אור וזוהר</small></span>
            </a>
            <nav className="mainnav" aria-label="ניווט ראשי">{NAV.map(([h, l]) => <a key={h} href={h} aria-current={cur(h)}>{l}</a>)}
              {admin && <a href="/admin" style={{ color: "#0a0e36", background: "var(--lime)", boxShadow: "0 0 12px rgba(198,255,61,.5)" }}>⚙️ ניהול</a>}</nav>
            <div className="head-actions">
              <a className="iconbtn" href="/account" aria-label={me ? "האזור האישי" : "כניסה"}>👤 <span className="lbl">{me ? (me.username || me.name || "האזור האישי") : "כניסה / הרשמה"}</span></a>
              <a className="iconbtn" href="/shop#cart" aria-label={`ההזמנה שלי, ${count} פריטים`}>🛒 <span className="lbl">ההזמנה שלי</span>{count > 0 && <span className="badge">{count}</span>}</a>
              <button className="iconbtn burger" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen(!open)} aria-label="תפריט">☰</button>
            </div>
          </div>
          <nav id="mnav" className="mobile-nav" data-open={open} aria-label="תפריט נייד">{NAV.map(([h, l]) => <a key={h} href={h} aria-current={cur(h)}>{l}</a>)}<a href="/account">האזור האישי</a>{admin && <a href="/admin">⚙️ ניהול</a>}</nav>
        </div>
      </header>
    </>
  );
}
