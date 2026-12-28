import Icon from "@/components/Icon";
import { sql, ready, getSettings, imageSrc } from "@/lib/db";
import { Leds } from "@/components/Leds";
import { CATS } from "@/lib/cats";
import MiniCard from "@/components/MiniCard";

// Stored ready-made and refreshed every 5 minutes (and at once after a change in management).
export const revalidate = 300;


export default async function Home() {
  let products: any[] = [], s: Record<string, string> = {};
  try {
    await ready();
    s = await getSettings();
    products = (await sql`select id, code, name, description, category, unit, price::float, kind, stock, image_url, image is not null as has_image,
      extract(epoch from updated_at)::bigint::text as updated from products where active order by sort, id`).map((p: any) => ({ ...p, image: imageSrc(p) }));
  } catch (e) { console.error(e); }
  const bundles = products.filter((p) => p.kind === "bundle" && p.code !== "P7").slice(0, 3);
  const cats = CATS.map((c) => ({ ...c, img: products.find((p) => p.category === c.name && p.image)?.image, n: products.filter((p) => p.category === c.name).length })).filter((x) => x.n);
  // A taste of the catalog: the first rentable items that have a picture.
  const popular = products.filter((p) => p.kind === "rent" && p.image).slice(0, 8);
  const colors = ["#c6ff3d", "#4fe3ff", "#ff4fb8"];

  return (
    <main>
      <section className="hero solo">
        <Leds />
        <div className="twinkles" aria-hidden>
          {[[8, 30], [16, 70], [24, 18], [33, 55], [70, 22], [78, 64], [86, 35], [92, 78], [52, 12], [60, 84], [4, 88], [44, 92]].map(([l, t], i) => (
            <span key={i} style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${(i * 0.43) % 3}s`, ["--c" as any]: ["#ee4f9c", "#5fd4e8", "#ffc83d", "#a77bff"][i % 4] }} />
          ))}
          <i className="orb o1" /><i className="orb o2" /><i className="orb o3" />
        </div>
        <div className="wrap in">
          <div>
            <span className="eyebrow"><Icon name="bow" size={16} /> קטלוג ומחירון השכרה · תשפ״ז</span>
            <h1>השמחה שלך,<br /><span className="shimmer">באור אחר</span></h1>
            <p className="lead">השכרת אביזרים מאירים לבתי ספר, לכיתות ולכל שמחה: וילונות לד, פנסי במה, אור שחור ואביזרי זוהר לכל המשתתפות. בוחרים תאריך, רואים מה פנוי ומזמינים אונליין.</p>
            <div className="row" style={{ marginTop: 28 }}>
              <a className="btn pri" href="/shop" style={{ minHeight: 54, fontSize: 18, padding: "0 28px" }}>לקטלוג ולהזמנה</a>
              <a className="btn ghost-light" href="/packages" style={{ minHeight: 54 }}>חבילות משתלמות</a>
              <a className="btn cyan" href="/catalog" style={{ minHeight: 54 }}><Icon name="download" size={18} /> הקטלוג להורדה</a>
            </div>
            <nav className="hero-cats" aria-label="קטגוריות">
              {cats.map((c) => <a key={c.slug} href={`/shop/${c.slug}`}>{c.name}</a>)}
            </nav>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden>
        <div className="track">
          {[0, 1].map((k) => (
            <div key={k} className="run">
              {["סוללות כלולות בכל הזמנה", "רואים מה פנוי לפני שמזמינים", "חבילות מוכנות במחיר משתלם", "איסוף מביתר עילית", "אפשרות הגעה לירושלים ולבית שמש", "טופס אחריות חתום ואישור במייל", "וילונות לד · פנסי במה · אור שחור · אביזרי זוהר"].map((t) => <span key={t}><i>✦</i>{t}</span>)}
            </div>
          ))}
        </div>
      </div>

      <div className="trust"><div className="wrap"><div className="in">
        <div className="it"><span className="ic"><Icon name="calendar" size={22} /></span><div><b>זמינות לפי תאריך</b><span>רואים מה פנוי לפני שמזמינים</span></div></div>
        <div className="it"><span className="ic" style={{ ["--c" as any]: "#c6ff3d" }}><Icon name="battery" size={22} /></span><div><b>סוללות כלולות</b><span>הכול מגיע מוכן להדלקה</span></div></div>
        <div className="it"><span className="ic" style={{ ["--c" as any]: "#4fe3ff" }}><Icon name="pin" size={22} /></span><div><b>ביתר עילית</b><span>אפשרות הגעה לירושלים ולבית שמש</span></div></div>
        <div className="it"><span className="ic" style={{ ["--c" as any]: "#ffc83d" }}><Icon name="sign" size={22} /></span><div><b>הזמנה אונליין</b><span>טופס אחריות חתום ואישור במייל</span></div></div>
      </div></div></div>

      {popular.length > 0 && <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2>פריטים נבחרים</h2><p>טעימה מהקטלוג. אפשר להוסיף לסל ישר מכאן</p></div><a className="btn" href="/shop">לכל הקטלוג ←</a></div>
        <div className="mini-grid">{popular.map((p) => <MiniCard key={p.id} p={p} />)}</div>
      </div></section>}

      <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2><span className="secnum" style={{ ["--c" as any]: "#ffc83d" }}>01</span>חבילות משתלמות</h2><p>הכול מוכן מראש. בוחרים חבילה ונדלקים</p></div><a className="btn" href="/packages">לכל החבילות ←</a></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: 20 }}>
          {bundles.map((b, i) => (
            <a key={b.id} href={`/product/${b.code}`} className="pcard" style={{ textDecoration: "none", color: "inherit" }}>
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
        <div className="sec-title"><div><h2><span className="secnum" style={{ ["--c" as any]: "#4fe3ff" }}>02</span>מה יש לנו</h2><p>כל הפריטים, לפי קטגוריות</p></div><a className="btn" href="/shop">לכל הקטלוג ←</a></div>
        <div className="cat-tiles">
          {cats.map((c) => (
            <a key={c.slug} className="cat-tile" href={`/shop/${c.slug}`} style={{ ["--c" as any]: c.color }}>
              {c.img && <img src={c.img} alt="" />}
              <div><b>{c.name}</b><span>{c.info} · {c.n} פריטים</span></div>
            </a>
          ))}
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2>לכל אירוע</h2><p>כמה רעיונות למה שאפשר להאיר</p></div></div>
        <div className="occasions">
          {[["star", "מסיבת כיתה", "משקפי ניאון, כפפות זוהרות ואור שחור לכל המשתתפות", "/shop/glow"],
            ["spark", "הצגה ומופע", "פנסי במה, סטרוב ומכונת בועות שהופכים במה לאירוע", "/shop/stage"],
            ["bulb", "שמחה ואולם", "וילונות לד, שרשראות נורות ונרות לד לאווירה חמה", "/shop/lighting"],
            ["box", "חבילה מוכנה", "הכול כבר מורכב לכן מראש, במחיר משתלם", "/packages"]].map(([ic, t, d, h]) => (
            <a key={t} className="occ" href={h}><span className="ic"><Icon name={ic as any} size={24} /></span><b>{t}</b><span>{d}</span></a>
          ))}
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="sec-title"><div><h2><span className="secnum" style={{ ["--c" as any]: "#ff4fb8" }}>03</span>איך מזמינים?</h2><p>שלושה צעדים, וזה אצלכן</p></div><a className="btn" href="/how">שאלות נפוצות ←</a></div>
        <div className="how">
          <div className="card"><div className="n">1</div><h3 style={{ margin: 0 }}>בוחרים תאריך ופריטים</h3><p className="mut" style={{ margin: "6px 0 0" }}>בקטלוג רואים מיד כמה פנוי מכל פריט בתאריך שלכן, ובוחרים פריטים או חבילה.</p></div>
          <div className="card"><div className="n">2</div><h3 style={{ margin: 0 }}>ממלאים וחותמים</h3><p className="mut" style={{ margin: "6px 0 0" }}>פרטים קצרים, דרך איסוף ותשלום, וחתימה על טופס האחריות. אפשר לשלם מראש בביט או באיסוף.</p></div>
          <div className="card"><div className="n">3</div><h3 style={{ margin: 0 }}>מקבלים אישור ונדלקים</h3><p className="mut" style={{ margin: "6px 0 0" }}>אישור מגיע למייל, מתאמים איסוף, ואחרי האירוע מחזירים. הפיקדון חוזר אחרי בדיקה.</p></div>
        </div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="cta-band">
          <div className="bubbles" aria-hidden>{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${6 + i * 11}%`, animationDelay: `${(i * 0.9) % 6}s`, animationDuration: `${6 + (i % 4)}s`, width: 10 + (i % 3) * 8, height: 10 + (i % 3) * 8 }} />)}</div>
          <div><h2>חסר לכן משהו?</h2><p style={{ margin: "6px 0 0", color: "#e4e0ff" }}>יש לכן רעיון לאביזר שהייתן רוצות לשכור? ספרו לנו, ואולי הוא יופיע בקטלוג הבא.</p></div>
          <div className="row"><a className="btn pri" href="/contact?kind=idea"><Icon name="bulb" size={18} /> הצעת רעיון</a><a className="btn ghost-light" href="/contact"><Icon name="chat" size={18} /> שליחת הודעה</a></div>
        </div>
      </div></section>
    </main>
  );
}
