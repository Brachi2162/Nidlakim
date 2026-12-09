// The opening catalog: the 27 products from the rental catalog, plus the items from the price list.
// Prices come from the final price list; items that weren't on it got an estimated price that can be changed in management.
export type SeedProduct = {
  code: string; name: string; description: string; category: string; unit: string;
  price: number; stock: number; kind: "rent" | "sale"; image?: string;
};

const img = (c: string) => `/catalog/${c}.jpg`;

export const CATEGORIES = ["תאורת אווירה", "במה ומקרנים", "זוהר לתלמידות", "קישוט ויצירה", "הופעות ובמה", "תוספות למכירה"];

export const SEED: SeedProduct[] = [
  { code: "A1", name: "וילון אורות 600 לד", description: "וילון חוטי אור 6×3 מ׳ עם 8 מצבי תאורה צבעוניים. רקע מושלם לבמה או לקיר כניסה.", category: "תאורת אווירה", unit: "יחידה", price: 25, stock: 4, kind: "rent", image: img("A1") },
  { code: "A2", name: "שרשרת נורות זוהרות", description: "80 נורות עם חוטי לד בגוון חם, חיבור USB ושלט. לתלייה מעל שולחנות או בחצר.", category: "תאורת אווירה", unit: "יחידה", price: 15, stock: 1, kind: "rent", image: img("A2") },
  { code: "A3", name: "חבילת 40 שרשראות פיות", description: "40 שרשראות לד צבעוניות באורך 1 מ׳, מופעלות בסוללה. למרכזי שולחן וצנצנות.", category: "תאורת אווירה", unit: "חבילה של 40", price: 25, stock: 1, kind: "rent", image: img("A3") },
  { code: "A4", name: "אורות פיות עם פקק", description: "10 שרשראות אור חם בפקק, מתאימות לבקבוקים ולעיצוב שולחנות.", category: "תאורת אווירה", unit: "חבילה של 10", price: 10, stock: 1, kind: "rent", image: img("A4") },
  { code: "A5", name: "חבל יוטה מואר", description: "חבל יוטה באורך 3 מ׳ עם 30 נורות בגוון חם, מופעל בסוללות.", category: "תאורת אווירה", unit: "יחידה", price: 10, stock: 1, kind: "rent", image: img("A5") },
  { code: "A6", name: "מנורות מדוזה צבעוניות", description: "ערכת 4 מנורות RGB תלויות בצורת מדוזה, שמרחפות מעל הקהל.", category: "תאורת אווירה", unit: "ערכה של 4", price: 25, stock: 1, kind: "rent", image: img("A6") },
  { code: "A7", name: "כדורי ירח זוהרים", description: "6 כדורי אור בצבעי קשת בגדלים מדורגים, לפינות צילום ולבמה.", category: "תאורת אווירה", unit: "סט של 6", price: 25, stock: 1, kind: "rent", image: img("A7") },
  { code: "A8", name: "50 נרות לד צבעוניים", description: "50 נרות לד מהבהבים. מתאימים לשולחנות, לשירי שבת ולקטעים שקטים.", category: "תאורת אווירה", unit: "סט של 50", price: 25, stock: 1, kind: "rent" },
  { code: "B1", name: "רחבת ריקודים מוארת", description: "רצפת לד 270×180 ס״מ בריבועים מתחלפים בצבעים עזים. לב האירוע.", category: "במה ומקרנים", unit: "יחידה", price: 150, stock: 1, kind: "rent", image: img("B1") },
  { code: "B2", name: "פנס פאר לבמה RGB", description: "18 נוריות לד, שלט רחוק ומצב הפעלה לפי צליל. מאיר במה ורחבה.", category: "במה ומקרנים", unit: "יחידה", price: 15, stock: 3, kind: "rent", image: img("B2") },
  { code: "B3", name: "מקרן אפקטים זהוב", description: "מקרן RGB עם אפקטים תאורתיים מסתחררים על התקרה והקירות.", category: "במה ומקרנים", unit: "יחידה", price: 25, stock: 1, kind: "rent", image: img("B3") },
  { code: "B4", name: "מקרן גלקסיה וזוהר צפוני", description: "מקרן גלים ושמיים בשבעה צבעים, מופעל בקול. אווירה של מים ושמיים.", category: "במה ומקרנים", unit: "יחידה", price: 25, stock: 1, kind: "rent", image: img("B4") },
  { code: "B5", name: "סט פנסי אור שחור UV", description: "פנסי UV שגורמים לכפפות, לשרוכים ולאביזרים הזוהרים לבלוט באולם חשוך.", category: "במה ומקרנים", unit: "סט", price: 35, stock: 1, kind: "rent" },
  { code: "B6", name: "מקרן סטרוב צבעוני", description: "סטרוב RGB/UV לרגעי שיא בריקוד.", category: "במה ומקרנים", unit: "יחידה", price: 25, stock: 1, kind: "rent" },
  { code: "B7", name: "מכונת בועות מוארת", description: "בועות עם תאורת לד, אפקט גדול בלי עשן ובלי להפעיל גלאי אש.", category: "במה ומקרנים", unit: "יחידה", price: 25, stock: 2, kind: "rent" },
  { code: "C1", name: "מקלות קצף זוהרים", description: "מקלות קצף עם תאורת לד מהבהבת בצבעים מתחלפים.", category: "זוהר לתלמידות", unit: "יחידה", price: 1, stock: 50, kind: "rent", image: img("C1") },
  { code: "C2", name: "משקפי ניאון", description: "משקפיים צבעוניים פלואורסצנטיים, ללא עדשות.", category: "זוהר לתלמידות", unit: "יחידה", price: 1, stock: 48, kind: "rent", image: img("C2") },
  { code: "C3", name: "כפפות זוהרות – גדול", description: "כפפות ירוקות שזוהרות באור שחור, למופעים וריקודים.", category: "זוהר לתלמידות", unit: "זוג", price: 1, stock: 28, kind: "rent", image: img("C3") },
  { code: "C4", name: "כפפות זוהרות – בינוני", description: "כפפות ירוקות רב־פעמיות שזוהרות בחושך.", category: "זוהר לתלמידות", unit: "זוג", price: 1, stock: 21, kind: "rent", image: img("C4") },
  { code: "C5", name: "מקלות סיבים אופטיים", description: "מקלות אור עם סיבים זוהרים בצבעים מתחלפים.", category: "זוהר לתלמידות", unit: "יחידה", price: 1, stock: 24, kind: "rent", image: img("C5") },
  { code: "C6", name: "שרוכים זוהרים", description: "שרוכי לד בצבעים מעורבים באורך 120 ס״מ.", category: "זוהר לתלמידות", unit: "זוג", price: 2, stock: 12, kind: "rent", image: img("C6") },
  { code: "C7", name: "שרוכי כוכבים זוהרים", description: "שרוכים זוהרים בחושך עם דוגמת כוכבים.", category: "זוהר לתלמידות", unit: "זוג", price: 2, stock: 4, kind: "rent", image: img("C7") },
  { code: "C8", name: "מניפת לד מתקפלת", description: "מניפת ריקוד עם תאורת לד בצבעים עזים.", category: "זוהר לתלמידות", unit: "יחידה", price: 3, stock: 1, kind: "rent", image: img("C8") },
  { code: "C10", name: "כנפי אור זוהרות", description: "כנפי לד לבנות למופעי במה, מופעלות ב־3 סוללות AA.", category: "זוהר לתלמידות", unit: "יחידה", price: 20, stock: 1, kind: "rent", image: img("C10") },
  { code: "D1", name: "ערכת קישוט ניאון", description: "4 פרנזים מנייר כסף ניאון עם לולאות תלייה. רקע צבעוני לאולם.", category: "קישוט ויצירה", unit: "ערכה של 4", price: 15, stock: 1, kind: "rent", image: img("D1") },
  { code: "D4", name: "סט חישוק זוהר", description: "מקל זוהר וכדור חוף זוהר, למשחקים ולפעילות חצר בערב.", category: "קישוט ויצירה", unit: "סט", price: 10, stock: 1, kind: "rent", image: img("D4") },
  { code: "E1", name: "מיקרופונים דמה – כסף", description: "4 מיקרופוני פלסטיק דמויי אמיתיים לתחפושות והופעות.", category: "הופעות ובמה", unit: "סט של 4", price: 8, stock: 1, kind: "rent", image: img("E1") },
  { code: "E2", name: "24 מיקרופונים מנצנצים", description: "ערכת 24 מיקרופונים צבעוניים לשירה קבוצתית.", category: "הופעות ובמה", unit: "סט של 24", price: 15, stock: 2, kind: "rent", image: img("E2") },
  { code: "C9", name: "גומיית שיער מאירה", description: "גומיית לד עם כמה מצבי תאורה. נשארת אצלכן למזכרת.", category: "תוספות למכירה", unit: "יחידה", price: 4, stock: 20, kind: "sale", image: img("C9") },
  { code: "D2", name: "צבעי אקריליק זוהרים", description: "12 צבעים זוהרים בחושך, 30 מ״ל כל אחד, לפעילות יצירה. נשארים אצלכן.", category: "תוספות למכירה", unit: "ערכה", price: 30, stock: 1, kind: "sale", image: img("D2") },
  { code: "D3", name: "אבני זוהר כחולות", description: "שקית אבנים פלואורסצנטיות שנטענות באור וזוהרות בחושך. נשארות אצלכן.", category: "תוספות למכירה", unit: "שקית", price: 5, stock: 20, kind: "sale", image: img("D3") },
  { code: "F1", name: "נוזל בועות", description: "בקבוק נוזל למכונת הבועות.", category: "תוספות למכירה", unit: "בקבוק", price: 8, stock: 10, kind: "sale" },
  { code: "F2", name: "צמיד זוהר למזכרת", description: "צמיד זוהר שבירה, נשאר אצל המשתתפות.", category: "תוספות למכירה", unit: "יחידה", price: 1.5, stock: 100, kind: "sale" },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  business_name: "נדלקים!",
  tagline: "השמחה שלך, באור אחר",
  phone: "054-854-2902",
  email: "brw2902@gmail.com",
  deposit: "100",
  min_order: "50",
  delivery_enabled: "1",
  delivery_fee: "50",
  pickup_address: "",
  pickup_hours: "א׳–ה׳ 16:00–20:00, בתיאום מראש",
  bit_enabled: "1",
  bit_phone: "054-854-2902",
  payment_link: "",
  late_fee: "20",
  terms: `אני מאשרת שקיבלתי את הפריטים שבהזמנה במצב תקין, ואני אחראית עליהם מרגע האיסוף ועד ההחזרה.
1. הפריטים יוחזרו עד תאריך ההחזרה שבהזמנה, שלמים, נקיים ובאותה אריזה.
2. על כל יום איחור בהחזרה ייגבו {late_fee} ₪.
3. פריט שאבד, נשבר או חזר לא תקין: ייגבה מחיר הפריט החלופי, ועד גובה זה ניתן לקזז מהפיקדון.
4. הפיקדון ({deposit} ₪) מוחזר לאחר בדיקת הפריטים בהחזרה.
5. השימוש בפריטים לפי ההוראות בלבד, ובהשגחת מבוגר. חלק מהפריטים כוללים חלקים קטנים ואינם מתאימים לילדים מתחת לגיל 3.
6. אין להעביר את הפריטים לצד שלישי.
7. ביטול הזמנה עד 48 שעות לפני האיסוף ללא עלות.`,
};
