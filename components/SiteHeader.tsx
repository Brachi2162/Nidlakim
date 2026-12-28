"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Icon from "./Icon";
import CartDrawer from "./CartDrawer";
import { openCart, readCart, cartCount } from "@/lib/cart";

const NAV = [["/", "ראשי"], ["/shop", "קטלוג והזמנה"], ["/packages", "חבילות"], ["/how", "איך זה עובד"], ["/catalog", "הקטלוג להורדה"], ["/contact", "צור קשר"]] as const;

export function BrandMark({ size = 42 }: { size?: number }) {
  return <span className="mark" style={{ width: size, height: size }} aria-hidden><svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24"><path d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5Z" fill="currentColor" /></svg></span>;
}

export function Logo({ h = 54 }: { h?: number }) {
  return <img className="logo-img" src="/logo-sm.png" alt="נדלקים" width={Math.round(h * 2.1)} height={h} />;
}

function ThemeToggle() {
  const [t, setT] = useState<"light" | "dark">("light");
  useEffect(() => { setT(document.documentElement.dataset.theme === "dark" ? "dark" : "light"); }, []);
  const flip = () => {
    const n = t === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n; setT(n);
    try { localStorage.setItem("theme", n); } catch {}
  };
  return <button className="iconbtn theme" onClick={flip} aria-label={t === "dark" ? "מעבר לעיצוב בהיר" : "מעבר לעיצוב כהה"} title={t === "dark" ? "עיצוב בהיר" : "עיצוב כהה"}><Icon name={t === "dark" ? "sun" : "moon"} /></button>;
}

export default function SiteHeader({ phone, area }: { phone: string; area: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [me, setMe] = useState<{ name: string; username: string | null; email: string } | null>(null);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const read = () => setCount(cartCount(readCart()));
    const who = () => fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.customer); setAdmin(!!d.is_admin); }).catch(() => {});
    read(); who();
    window.addEventListener("cart", read); window.addEventListener("storage", read); window.addEventListener("auth", who);
    return () => { window.removeEventListener("cart", read); window.removeEventListener("storage", read); window.removeEventListener("auth", who); };
  }, []);
  useEffect(() => setOpen(false), [path]);

  const cur = (href: string) => ((href === "/" ? path === "/" : path === href || path.startsWith(href + "/")) ? "page" : undefined);
  const who = me ? (me.name?.split(" ")[0] || me.username || "האזור האישי") : "כניסה";
  return (
    <>
      <div className="topstrip"><div className="in">
        <span><Icon name="spark" size={15} /> סוללות כלולות בכל הזמנה</span>
        <span><Icon name="pin" size={15} /> {area}</span>
        <a href={`tel:${phone.replace(/\D/g, "")}`}><Icon name="phone" size={15} /> <span dir="ltr">{phone}</span></a>
      </div></div>
      <header className="site-head">
        <div className="wrap">
          <div className="in">
            <Link href="/" className="brand" aria-label="נדלקים! דף הבית">
              <Logo />
            </Link>
            <nav className="mainnav" aria-label="ניווט ראשי">
              {NAV.map(([h, l]) => <Link key={h} href={h} aria-current={cur(h)}>{l}</Link>)}
            </nav>
            <div className="head-actions">
              <ThemeToggle />
              {admin && <Link className="iconbtn adminlink" href="/admin" aria-label="ניהול"><Icon name="gear" /><span className="lbl">ניהול</span></Link>}
              <Link className="iconbtn" href="/account" aria-label={me ? "האזור האישי" : "כניסה לאזור האישי"}><Icon name="user" /><span className="lbl">{who}</span></Link>
              <button className="iconbtn cartbtn" onClick={openCart} aria-label={`הסל, ${count} פריטים`}><Icon name="bag" /><span className="lbl">הסל</span>{count > 0 && <span className="badge">{count}</span>}</button>
              <button className="iconbtn burger" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen(!open)} aria-label={open ? "סגירת התפריט" : "תפריט"}><Icon name={open ? "x" : "menu"} /></button>
            </div>
          </div>
          <nav id="mnav" className="mobile-nav" data-open={open} aria-label="תפריט נייד">
            {NAV.map(([h, l]) => <Link key={h} href={h} aria-current={cur(h)}>{l}</Link>)}
            <Link href="/account">האזור האישי</Link>
            {admin && <Link href="/admin"><Icon name="gear" size={16} /> ניהול</Link>}
          </nav>
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
