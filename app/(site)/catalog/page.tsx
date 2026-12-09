import PageHead from "@/components/PageHead";
import CatalogEmail from "@/components/CatalogEmail";

export const metadata = { title: "הקטלוג להורדה · נדלקים!" };

export default function CatalogPage() {
  return (
    <>
      <PageHead title="הקטלוג להורדה" sub="קטלוג ומחירון ההשכרה המלא, להורדה או ישר למייל." crumbs={[["הקטלוג להורדה"]]} />
      <main className="wrap" style={{ paddingTop: 34 }}>
        <div className="dl-card">
          <div className="dl-cover">
            <div>
              <div style={{ fontSize: 46 }}>🎀</div>
              <div className="big">נדלקים!</div>
              <p style={{ color: "#cfcaf7", margin: "10px 0 0", fontSize: 18 }}>קטלוג ומחירון השכרה · תשפ״ז</p>
              <p style={{ color: "#a9a6d6", margin: "4px 0 0" }}>14 עמודים · PDF · כ־3.7MB</p>
            </div>
          </div>
          <div style={{ padding: "28px 28px 30px", display: "grid", gap: 18, alignContent: "center" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 28 }}>מה יש בקטלוג?</h2>
              <p className="mut" style={{ margin: "6px 0 0" }}>כל הפריטים עם תמונות ומחירים, 6 חבילות משתלמות, תוספות, ואיך מזמינים. מתאים לשלוח למנהלת או לוועד.</p>
            </div>
            <a className="btn pri" href="/nidlakim-catalog.pdf" download="נדלקים - קטלוג השכרה.pdf" style={{ minHeight: 54, fontSize: 18 }}>⬇ הורדת הקטלוג (PDF)</a>
            <a className="btn" href="/nidlakim-catalog.pdf" target="_blank" rel="noopener">👁 פתיחה בדפדפן</a>
            <CatalogEmail />
          </div>
        </div>
      </main>
    </>
  );
}
