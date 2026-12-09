import Icon from "./Icon";
import { Logo } from "./SiteHeader";

export default function SiteFooter({ s }: { s: Record<string, string> }) {
  const tel = (s.phone || "").replace(/\D/g, "");
  return (
    <footer className="site-foot">
      <div className="wrap cols">
        <div>
          <a href="/" className="brand" aria-label="נדלקים! דף הבית"><Logo h={70} /></a>
          <p style={{ margin: "14px 0 0", maxWidth: 320 }}>{s.tagline}. השכרת אביזרים מאירים לבתי ספר, לכיתות ולכל שמחה.</p>
          <div className="row" style={{ gap: 8, marginTop: 16 }}>
            <a className="social" href={`tel:${tel}`} aria-label="טלפון"><Icon name="phone" size={18} /></a>
            <a className="social" href={`https://wa.me/972${tel.replace(/^0/, "")}`} target="_blank" rel="noopener" aria-label="וואטסאפ"><Icon name="whatsapp" size={18} /></a>
            <a className="social" href={`mailto:${s.email}`} aria-label="מייל"><Icon name="mail" size={18} /></a>
          </div>
        </div>
        <div><h4>האתר</h4><a href="/shop">קטלוג והזמנה</a><a href="/packages">חבילות משתלמות</a><a href="/how">איך זה עובד ושאלות נפוצות</a><a href="/catalog">הקטלוג להורדה</a><a href="/account">האזור האישי</a></div>
        <div><h4>קטגוריות</h4><a href="/shop/lighting">תאורת אווירה</a><a href="/shop/stage">במה והופעות</a><a href="/shop/glow">זוהר לתלמידות</a><a href="/shop/extras">תוספות</a></div>
        <div><h4>יצירת קשר</h4><a href={`tel:${tel}`} dir="ltr" style={{ textAlign: "right" }}>{s.phone}</a><a href={`mailto:${s.email}`}>{s.email}</a>{s.phone2 && <a href={`tel:${s.phone2.replace(/\D/g, "")}`} dir="ltr" style={{ textAlign: "right" }}>{s.phone2}</a>}{s.email2 && <a href={`mailto:${s.email2}`}>{s.email2}</a>}<a href="/contact">שליחת הודעה</a><a href="/contact?kind=idea">הצעת רעיון להשכרה</a></div>
      </div>
      <div className="wrap bottom"><span>© {new Date().getFullYear()} {s.business_name} · כל הזכויות שמורות</span><span>{s.area}</span></div>
    </footer>
  );
}
