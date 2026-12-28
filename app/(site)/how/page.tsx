import PageHead from "@/components/PageHead";
import { getSettings } from "@/lib/db";

export const metadata = { title: "איך זה עובד · נדלקים!" };
// Stored ready-made and refreshed every 5 minutes (and at once after a change in management).
export const revalidate = 300;

export default async function How() {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const faq: [string, string][] = [
    ["כמה זמן אפשר להחזיק את הציוד?", "בדרך כלל אוספים יום לפני האירוע ומחזירים יום אחרי. את תאריכי האיסוף וההחזרה בוחרים בהזמנה, ורואים מראש מה פנוי בדיוק לימים האלה."],
    ["איך משלמים?", `אפשר לשלם מראש בביט או בפייבוקס למספר ${s.bit_phone || s.phone || ""}, או לשלם כשבאים לקחת את הציוד. אחרי ההזמנה מופיעות הוראות התשלום בדף ההזמנה ובמייל.`],
    ["מה זה הפיקדון?", `פיקדון של ₪${s.deposit || "100"} משולם באיסוף, ומוחזר אחרי שבודקים שכל הפריטים חזרו שלמים.`],
    ["סוללות כלולות?", "כן. כל הפריטים שעובדים על סוללות מגיעים עם סוללות, מוכנים להדלקה."],
    ["מאיפה אוספים?", `מ${s.area || "ביתר עילית"}. את הכתובת המדויקת שולחים באישור ההזמנה. יש גם אפשרות משלוח${s.delivery_fee ? ` ב־₪${s.delivery_fee}` : ""}.`],
    ["מה אם משהו נשבר או הולך לאיבוד?", "גובים את מחיר הפריט החלופי, ועד גובה זה אפשר לקזז מהפיקדון. כל הפרטים נמצאים בטופס האחריות שחותמים עליו בהזמנה."],
    ["אפשר לבטל?", "ביטול עד 48 שעות לפני האיסוף הוא ללא עלות. אחרי זה, כדאי לדבר איתנו."],
    ["יש מינימום הזמנה?", `כן, ₪${s.min_order || "50"}.`],
  ];
  return (
    <>
      <PageHead title="איך זה עובד" sub="שלושה צעדים, וזה אצלכן. וכל מה שחשוב לדעת." crumbs={[["איך זה עובד"]]} />
      <main className="wrap" style={{ paddingTop: 34 }}>
        <div className="how">
          <div className="card" style={{ padding: 24 }}><div className="n">1</div><h3 style={{ margin: 0 }}>בוחרים תאריך ופריטים</h3><p className="mut" style={{ margin: "6px 0 0" }}>בקטלוג רואים מיד כמה פנוי מכל פריט בתאריך שלכן, ובוחרים פריטים או חבילה.</p></div>
          <div className="card" style={{ padding: 24 }}><div className="n">2</div><h3 style={{ margin: 0 }}>ממלאים וחותמים</h3><p className="mut" style={{ margin: "6px 0 0" }}>פרטים קצרים, דרך איסוף ותשלום, וחתימה דיגיטלית על טופס האחריות.</p></div>
          <div className="card" style={{ padding: 24 }}><div className="n">3</div><h3 style={{ margin: 0 }}>מקבלים אישור ונדלקים</h3><p className="mut" style={{ margin: "6px 0 0" }}>אישור מגיע למייל, מתאמים איסוף, ואחרי האירוע מחזירים.</p></div>
        </div>
        <h2 style={{ fontSize: 32, margin: "48px 0 16px" }}>שאלות נפוצות</h2>
        <div className="faq" style={{ display: "grid", gap: 12 }}>
          {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
        <div className="row" style={{ marginTop: 30 }}>
          <a className="btn pri" href="/shop">לקטלוג ולהזמנה</a><a className="btn" href="/contact">יש לי עוד שאלה</a>
        </div>
      </main>
    </>
  );
}
