import Icon from "@/components/Icon";
import Contact from "@/components/Contact";
import { getSettings } from "@/lib/db";

export const metadata = { title: "צור קשר · נדלקים!" };
// Stored ready-made and refreshed every 5 minutes (and at once after a change in management).
export const revalidate = 300;

export default async function Page() {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <div className="crumbs"><a href="/">ראשי</a> / צור קשר</div>
        <h1>צור קשר</h1>
        <p>שאלה, בקשה מיוחדת או רעיון לאביזר חדש? נשמח לשמוע.</p>
      </div></div>
      <div className="wrap" style={{ paddingTop: 30, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 22, alignItems: "start" }}>
        <Contact />
        <aside className="card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: 22 }}>מעדיפות לדבר?</h3>
          {[[s.phone, s.email], [s.phone2, s.email2]].filter(([ph, em]) => ph || em).map(([ph, em], i) => (
            <div key={i} className="contact-person">
              {ph && <div className="row" style={{ gap: 8 }}>
                <a className="btn" style={{ flex: 1 }} href={`tel:${ph.replace(/\D/g, "")}`}><Icon name="phone" size={20} /> <span dir="ltr">{ph}</span></a>
                <a className="btn" href={`https://wa.me/972${ph.replace(/\D/g, "").replace(/^0/, "")}`} target="_blank" rel="noopener" aria-label={`וואטסאפ ל־${ph}`}><Icon name="whatsapp" size={20} /> וואטסאפ</a>
              </div>}
              {em && <a className="btn" href={`mailto:${em}`}><Icon name="mail" size={20} /> {em}</a>}
            </div>
          ))}
          <p className="mut row" style={{ margin: 0, gap: 6 }}><Icon name="pin" size={18} /> {s.area}</p>
        </aside>
      </div>
    </>
  );
}
