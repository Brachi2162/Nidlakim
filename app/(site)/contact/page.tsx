import Icon from "@/components/Icon";
import Contact from "@/components/Contact";
import { getSettings } from "@/lib/db";

export const metadata = { title: "צור קשר · נדלקים!" };
export const dynamic = "force-dynamic";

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
          <a className="btn" href={`tel:${(s.phone || "").replace(/\D/g, "")}`}><Icon name="phone" size={20} /> <span dir="ltr">{s.phone}</span></a>
          <a className="btn" href={`https://wa.me/972${(s.phone || "").replace(/\D/g, "").replace(/^0/, "")}`} target="_blank" rel="noopener"><Icon name="whatsapp" size={20} /> וואטסאפ</a>
          <a className="btn" href={`mailto:${s.email}`}><Icon name="mail" size={20} /> {s.email}</a>
          <p className="mut row" style={{ margin: 0, gap: 6 }}><Icon name="pin" size={18} /> {s.area}</p>
        </aside>
      </div>
    </>
  );
}
