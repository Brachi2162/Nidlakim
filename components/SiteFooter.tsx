import Link from "next/link";
import Icon from "./Icon";
import { Logo } from "./SiteHeader";

export default function SiteFooter({ s }: { s: Record<string, string> }) {
  const tel = (s.phone || "").replace(/\D/g, "");
  return (
    <footer className="site-foot">
      <div className="wrap cols">
        <div>
          <Link href="/" className="brand" aria-label="נדלקים! דף הבית"><Logo h={70} /></Link>
          <p style={{ margin: "14px 0 0", maxWidth: 320 }}>{s.tagline}. השכרת אביזרים מאירים לבתי ספר, לכיתות ולכל שמחה.</p>
          <div className="row" style={{ gap: 8, marginTop: 16 }}>
            <a className="social" href={`tel:${tel}`} aria-label="טלפון"><Icon name="phone" size={18} /></a>
            <a className="social" href={`https://wa.me/972${tel.replace(/^0/, "")}`} target="_blank" rel="noopener" aria-label="וואטסאפ"><Icon name="whatsapp" size={18} /></a>
            <a className="social" href={`mailto:${s.email}`} aria-label="מייל"><Icon name="mail" size={18} /></a>
          </div>
        </div>
        <div><h4>האתר</h4><Link href="/shop">קטלוג והזמנה</Link><Link href="/packages">חבילות משתלמות</Link><Link href="/how">איך זה עובד ושאלות נפוצות</Link><Link href="/catalog">הקטלוג להורדה</Link><Link href="/account">האזור האישי</Link></div>
        <div><h4>קטגוריות</h4><Link href="/shop/lighting">תאורת אווירה</Link><Link href="/shop/stage">במה והופעות</Link><Link href="/shop/glow">זוהר לתלמידות</Link><Link href="/shop/extras">תוספות</Link></div>
        <div><h4>יצירת קשר</h4><a href={`tel:${tel}`} dir="ltr" style={{ textAlign: "right" }}>{s.phone}</a><a href={`mailto:${s.email}`}>{s.email}</a>{s.phone2 && <a href={`tel:${s.phone2.replace(/\D/g, "")}`} dir="ltr" style={{ textAlign: "right" }}>{s.phone2}</a>}{s.email2 && <a href={`mailto:${s.email2}`}>{s.email2}</a>}<Link href="/contact">שליחת הודעה</Link><Link href="/contact?kind=idea">הצעת רעיון להשכרה</Link></div>
      </div>
      <div className="wrap bottom"><span>© {new Date().getFullYear()} {s.business_name} · כל הזכויות שמורות</span><span className="credit"><a href="tel:0548542902" dir="ltr">054-854-2902</a> · <a href="mailto:brw2902@gmail.com">brw2902@gmail.com</a></span></div>
    </footer>
  );
}
