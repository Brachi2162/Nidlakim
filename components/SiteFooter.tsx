export default function SiteFooter({ s }: { s: Record<string, string> }) {
  return (
    <footer className="site-foot">
      <div className="wrap cols">
        <div>
          <div className="brand" style={{ color: "#fff" }}><span className="mark" aria-hidden>🎀</span><span><b>{s.business_name}</b></span></div>
          <p style={{ margin: "14px 0 0", maxWidth: 320 }}>{s.tagline}. השכרת אביזרים מאירים לבתי ספר, כיתות וכל שמחה.</p>
        </div>
        <div><h4>האתר</h4><a href="/shop">קטלוג והזמנה</a><a href="/shop?cat=חבילות משתלמות">חבילות משתלמות</a><a href="/#how">איך זה עובד</a><a href="/account">האזור האישי</a></div>
        <div><h4>צרי קשר</h4><a href={`tel:${s.phone.replace(/\D/g, "")}`} dir="ltr" style={{ textAlign: "right" }}>{s.phone}</a><a href={`mailto:${s.email}`}>{s.email}</a><a href="/contact">שליחת הודעה</a><a href="/contact?kind=idea">הצעת רעיון להשכרה</a></div>
        <div><h4>טוב לדעת</h4><span style={{ display: "block" }}>מינימום הזמנה ₪{s.min_order}</span><span style={{ display: "block" }}>סוללות כלולות</span><span style={{ display: "block" }}>{s.area}</span></div>
      </div>
      <div className="wrap bottom"><span>© {new Date().getFullYear()} {s.business_name}</span><a href="/admin" style={{ display: "inline", fontSize: 12, opacity: .6 }}>כניסת מנהלת</a></div>
    </footer>
  );
}
