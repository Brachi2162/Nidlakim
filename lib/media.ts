// Product photos (4 angles each, in public/p) and the products that came with them.
// Applied once per MEDIA_VERSION, at startup; it never touches prices, stock or texts already set in management.
export const MEDIA_VERSION = "2";

const four = (code: string) => [1, 2, 3, 4].map((n) => `/p/${code}-${n}.jpg`);

// Products already on the site that got new photos.
export const PHOTOS: string[] = ["A1", "A2", "A3", "A4", "A5", "B1", "B2", "B4", "B5", "B6", "C1", "C2", "C3", "C4", "D1", "E2"];

// New products: added hidden (not shown to customers) until a price and stock are set in management.
export const DRAFTS: { code: string; name: string; category: string }[] = [
  { code: "N04", name: "40 שרשראות פיות", category: "תאורת אווירה" },
  { code: "N06", name: "חבל יוטה מואר 3 מטר", category: "תאורת אווירה" },
  { code: "N07", name: "מנורות מדוזה צבעוניות RGB", category: "תאורת אווירה" },
  { code: "N09", name: "רחבת ריקודים מוארת", category: "במה והופעות" },
  { code: "N11", name: "מקרן אפקטים זהוב", category: "תאורת אווירה" },
  { code: "N12", name: "מקרן גלקסיה", category: "תאורת אווירה" },
  { code: "N13", name: "מיקרופונים דמה כסף", category: "במה והופעות" },
  { code: "N16", name: "50 מקלות קצף זוהרים", category: "זוהר לתלמידות" },
  { code: "N20", name: "12 שרוכים זוהרים לד 120 ס״מ", category: "זוהר לתלמידות" },
  { code: "N21", name: "שרוכי כוכבים זוהרים בחושך", category: "זוהר לתלמידות" },
  { code: "N24", name: "12 צבעי אקריליק זוהרים בחושך", category: "תוספות" },
  { code: "N25", name: "1008 אבני זוהר כחולות", category: "תוספות" },
  { code: "N26", name: "סט חישוק, מקל וכדור חוף זוהר", category: "זוהר לתלמידות" },
  { code: "N30", name: "מקרן גלי מים", category: "תאורת אווירה" },
  { code: "N31", name: "מסגרת שחורה", category: "תוספות" },
  { code: "N32", name: "פונפונים מטאליים", category: "תוספות" },
  { code: "N33", name: "מעמד אקריליק A6", category: "תוספות" },
  { code: "N34", name: "מעמדי גזע עץ", category: "תוספות" },
  { code: "N35", name: "סט מניפות תכלת", category: "תוספות" },
];

// Version 2: the new products go on the site, with a short description and unit. Until a price is set in management
// they show "price coming soon" and can only be asked about, not ordered. Texts already edited in management are kept.
export const PUBLISH: Record<string, { description: string; unit: string }> = {
  N04: { description: "ארבעים שרשראות פיות דקות עם נורות לד חמות. נכנסות לצנצנות, לבקבוקים ולזרי פרחים, ומפזרות אור עדין על השולחנות.", unit: "סט" },
  N06: { description: "חבל יוטה עבה עם נורות לד קטנות לאורכו, באורך 3 מטר. מקשט מעקות, במות ושולחנות במראה טבעי וחם.", unit: "יחידה" },
  N07: { description: "מנורות תלויות בצורת מדוזה, עם זרועות זוהרות בצבעי RGB מתחלפים. נראות כאילו הן מרחפות באוויר.", unit: "סט" },
  N09: { description: "רחבת ריקודים מוארת ממשבצות אור צבעוניות שמתחלפות. הופכת כל פינה לרחבה של מסיבה.", unit: "יחידה" },
  N11: { description: "מקרן אפקטים בגוון זהוב, שמטיל על הקירות והתקרה דוגמה של אור מנצנץ. נשלט בכפתורים.", unit: "יחידה" },
  N12: { description: "מקרן גלקסיה שממלא את החדר באורות צבעוניים מסתחררים, כמו שמי לילה.", unit: "יחידה" },
  N13: { description: "מיקרופונים דמה בצבע כסף ושחור, למופעים, להצגות ולצילומים.", unit: "סט" },
  N16: { description: "חמישים מקלות קצף זוהרים בצבעים חזקים, לחלק לכל המשתתפות ולהדליק את האולם.", unit: "סט" },
  N20: { description: "שנים־עשר שרוכים זוהרים עם לד, באורך 120 ס״מ, בכמה צבעים. מאירים נעליים, תלבושות וקישוטים.", unit: "סט" },
  N21: { description: "שרוכים שחורים עם כוכבים שזוהרים בחושך. נטענים באור ומאירים כשמחשיכים.", unit: "סט" },
  N24: { description: "שנים־עשר צבעי אקריליק שזוהרים בחושך, לציור, לקישוט ולפעילויות יצירה.", unit: "סט" },
  N25: { description: "אבני זוהר כחולות שנטענות באור ומאירות בחושך. לקישוט שולחנות, אגרטלים ושבילים.", unit: "סט" },
  N26: { description: "חישוק, מקל וכדור חוף שזוהרים באורות צבעוניים. למשחק ולמופע בחושך.", unit: "סט" },
  N30: { description: "מקרן גלי מים שמטיל אור כחול גלי, כאילו נמצאים מתחת לים. עם יתד לנעיצה.", unit: "יחידה" },
  N31: { description: "מסגרות שחורות עומדות, לשלטים, לתפריטים ולתמונות על השולחן.", unit: "סט" },
  N32: { description: "פונפונים מטאליים מנצנצים בצבעים שונים, לריקודים, להופעות ולקישוט.", unit: "סט" },
  N33: { description: "מעמדי אקריליק שקופים בגודל A6, בגוונים עדינים. לשלטים קטנים, למספרי שולחן ולתפריטים.", unit: "סט" },
  N34: { description: "מעמדים בצורת גזע עץ בשלושה גבהים, עם אור חם מבפנים. לעמדות, למרכזי שולחן ולפינות צילום.", unit: "סט" },
  N35: { description: "סט מניפות במבוק בצבע תכלת, עם שקיות בד ותגיות. מתנה קטנה ונעימה לכל משתתפת.", unit: "סט" },
};

export async function applyMedia(tx: any) {
  for (const code of PHOTOS) {
    const imgs = four(code);
    // The first photo becomes the main one, unless a photo was uploaded in management.
    await tx`update products set images = ${imgs}, image_url = case when image is null then ${imgs[0]} else image_url end, updated_at = now()
      where code = ${code} and active`;
  }
  for (const [i, d] of DRAFTS.entries()) {
    const imgs = four(d.code);
    await tx`insert into products (code, name, description, category, unit, price, stock, kind, active, sort, image_url, images)
      values (${d.code}, ${d.name}, '', ${d.category}, 'יחידה', 0, 0, 'rent', false, ${900 + i}, ${imgs[0]}, ${imgs})
      on conflict do nothing`;
  }
  for (const [code, d] of Object.entries(PUBLISH)) {
    await tx`update products set active = true, updated_at = now(),
      description = case when description = '' then ${d.description} else description end,
      unit = case when unit = 'יחידה' then ${d.unit} else unit end
      where code = ${code}`;
  }
}
