import { sql, ready, getSettings, imageSrc } from "@/lib/db";
import { Leds } from "@/components/Leds";

export const dynamic = "force-dynamic";

const CAT_INFO: Record<string, string> = {
  "תאורת אווירה": "וילונות לד, שרשראות ונרות שהופכים כל אולם לחלום",
  "במה והופעות": "פנסי במה, אור שחור, בועות ואביזרי הופעה",
  "זוהר לתלמידות": "אביזרים אישיים לכל משתתפת, במחיר ליחידה",
  "תוספות": "קטנות שעושות את ההבדל, ונשארות אצלכן",
};

export default async function Home() {
  let products: any[] = [], s: Record<string, string> = {};
  try {
    await ready();
    s = await getSettings();
    products = (await sql`select id, code, name, description, category, unit, price::float, kind, image_url, image is not null as has_image,
      extract(epoch from updated_at)::bigint::text as updated from products where active order by sort, id`).map((p: any) => ({ ...p, image: imageSrc(p) }));
  } catch (e) { console.error(e); }
  const bundles = products.filter((p) => p.kind === "bundle" && p.code !== "P7").slice(0, 3);
  const cats = Object.keys(CAT_INFO).map((c) => ({ c, img: products.find((p) => p.category === c && p.image)?.image, n: products.filter((p) => p.category === c).length })).filter((x) => x.n);
  const byCode = (c: string) => products.find((p) => p.code === c)?.image;
  const heroImgs = ["A1", "B1", "C2"].map(byCode).filter(Boolean) as string[];
  const colors = ["#5b2bd6", "#0a9bb8", "#e2288f"];

  return (
    <main>
      <section className="hero">
        <Leds />
        <div className="wrap in">
          <div>
            <span className="eyebrow">🎀 קטלוג ומחירון השכרה · תשפ״ז</span>
            <h1>השמחה שלך,<br />באור אחר</h1>
            <p className="lead">השכרת אביזרים מאירים לבתי ספר, לכיתות ולכל שמחה: וילונות לד, פנסי במה, אור שחור ואביזרי זוהר לכל המשתתפות. בוחרים תאריך, רואים מה פנוי ומזמינים אונליין.</p>
            <div className="row" style={{ marginTop: 28 }}>
              <a className="btn pri" href="/shop" style={{ minHeight: 54, fontSize: 18, padding: "0 28px" }}>לקטלוג ולהזמנה</a>
              <a className="btn ghost-light" href="/shop?cat=חבילות משתלמות" style={{ minHeight: 54 }}>חבילות משתלמות</a>
            </div>
          </div>
          <div className="hero-photos" aria-hidden>{heroImgs.map((src) => <img key={src} src={src} alt="" />)}</div>
        </div>
      </section>

      <div className="trust"><div className="wrap"><div className="in">
        <div className="it"><span className="ic">📅</span><div><b>זמינות לפי תאריך</b><span>רואים מה פנוי לפני שמזמינים</span></div></div>
        <div className="it"><span className="ic">🔋</span><div><b>סוללות כלולות</b><span>הכול מגיע מוכן להדלקה</span></div></div>
        <div className="it"><span className="ic">📍</span><div><b>ביתר עילית</b><span>אפשרות הגעה לירושלים ולבית שמש</span></div></div>
        <div className="it"><span className="ic">✍️</span><div><b>הזמנה אונליין</b><span>טופס אחריות חתום ואישור במייל</span></div></div>
      </div></div></div>

      <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2>חבילות משתלמות</h2><p>הכול מוכן מראש. בוחרים חבילה ונדלקים</p></div><a className="btn" href="/shop?cat=חבילות משתלמות">לכל החבילות ←</a></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: 20 }}>
          {bundles.map((b, i) => (
            <a key={b.id} href="/shop?cat=חבילות משתלמות" className="pcard" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="ph" style={{ aspectRatio: "16/10" }}>
                {b.image && <img src={b.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <span className="ribbon" style={{ ["--c" as any]: colors[i % 3] }}>₪{b.price}</span>
              </div>
              <div style={{ padding: "16px 18px 18px" }}>
                <h3 style={{ margin: 0, fontSize: 24 }}>{b.name}</h3>
                <p className="mut" style={{ margin: "6px 0 0", fontSize: 15, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{b.description}</p>
              </div>
            </a>
          ))}
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2>מה יש לנו</h2><p>כל הפריטים, לפי קטגוריות</p></div></div>
        <div className="cat-tiles">
          {cats.map(({ c, img, n }) => (
            <a key={c} className="cat-tile" href={`/shop?cat=${encodeURIComponent(c)}`}>
              {img && <img src={img} alt="" />}
              <div><b>{c}</b><span>{CAT_INFO[c]} · {n} פריטים</span></div>
            </a>
          ))}
        </div>
      </div></section>

      <section id="how" className="section" style={{ scrollMarginTop: 90 }}><div className="wrap">
        <div className="sec-title"><div><h2>איך מזמינים?</h2><p>שלושה צעדים, וזה אצלכן</p></div></div>
        <div className="how">
          <div className="card"><div className="n">1</div><h3 style={{ margin: 0 }}>בוחרים תאריך ופריטים</h3><p className="mut" style={{ margin: "6px 0 0" }}>בקטלוג רואים מיד כמה פנוי מכל פריט בתאריך שלכן, ובוחרים פריטים או חבילה.</p></div>
          <div className="card"><div className="n">2</div><h3 style={{ margin: 0 }}>ממלאים וחותמים</h3><p className="mut" style={{ margin: "6px 0 0" }}>פרטים קצרים, דרך איסוף ותשלום, וחתימה על טופס האחריות. אפשר לשלם מראש בביט או באיסוף.</p></div>
          <div className="card"><div className="n">3</div><h3 style={{ margin: 0 }}>מקבלים אישור ונדלקים</h3><p className="mut" style={{ margin: "6px 0 0" }}>אישור מגיע למייל, מתאמים איסוף, ואחרי האירוע מחזירים. הפיקדון חוזר אחרי בדיקה.</p></div>
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="cta-band">
          <div><h2>חסר לכן משהו?</h2><p style={{ margin: "6px 0 0", color: "#e4e0ff" }}>יש לכן רעיון לאביזר שהייתן רוצות לשכור? ספרו לנו, ואולי הוא יופיע בקטלוג הבא.</p></div>
          <div className="row"><a className="btn pri" href="/contact?kind=idea">💡 הצעת רעיון</a><a className="btn ghost-light" href="/contact">✉️ שליחת הודעה</a></div>
        </div>
      </div></section>
    </main>
  );
}
