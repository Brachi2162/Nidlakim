// The catalog from "נדלקים! קטלוג ומחירון השכרה תשפ״ז" (the price list with reduced prices).
// Stock quantities come from the order cart; anything that changed can be fixed in the management site.
export type SeedProduct = {
  code: string; name: string; description: string; category: string; unit: string;
  price: number; stock: number; kind: "rent" | "sale" | "bundle"; image?: string; parts?: [string, number][];
};

export const CATALOG_VERSION = "2";
const img = (c: string) => `/catalog/${c}.jpg`;

export const SEED: SeedProduct[] = [
  // Packages
  { code: "P1", name: "כיתה זוהרת", description: "כל מה שצריך למסיבת זוהר כיתתית: כל בת מקבלת משקפי ניאון, מקל סיבים אופטיים וזוג כפפות זוהרות, ופנסי האור השחור ומקרן הסטרוב מדליקים את כל החדר.", category: "חבילות משתלמות", unit: "חבילה", price: 79, stock: 0, kind: "bundle", image: img("P1"), parts: [["C1", 35], ["C2", 35], ["C3", 35], ["B2", 1], ["B3", 1]] },
  { code: "P2", name: "מופע על הבמה", description: "במה מוכנה להופעה: שלושה פנסי פאר צובעים את הבמה, וילון האורות יוצר רקע מנצנץ, כנפי האור מוסיפות רגע מרהיב, ו־24 מיקרופונים לכל המקהלה.", category: "חבילות משתלמות", unit: "חבילה", price: 79, stock: 0, kind: "bundle", image: img("P2"), parts: [["B1", 3], ["B5", 1], ["B6", 1], ["A1", 1]] },
  { code: "P3", name: "אולם של אור", description: "החבילה שהופכת אולם שלם: שני וילונות אורות על הקירות, שלושה פנסי במה, 50 נרות לד על השולחנות, שרשראות פיות ומכונת בועות לרגע השיא.", category: "חבילות משתלמות", unit: "חבילה", price: 115, stock: 0, kind: "bundle", image: img("P3"), parts: [["A1", 2], ["B1", 3], ["A5", 1], ["A3", 1], ["B4", 1]] },
  { code: "P4", name: "פינת צילום", description: "פינה שכולן ירצו להצטלם בה: וילון אורות כרקע, כדורי ירח צבעוניים בקדמת התמונה ופרנזים מנצנצים בצבעי ניאון.", category: "חבילות משתלמות", unit: "חבילה", price: 39, stock: 0, kind: "bundle", image: img("P4"), parts: [["A1", 1], ["A4", 1], ["D1", 1]] },
  { code: "P5", name: "ערב קסום", description: "אווירה רכה וחלומית: נרות לד ושרשראות פיות על השולחנות, שרשרת נורות חמה מלמעלה, כדורי ירח ומכונת בועות מוארת.", category: "חבילות משתלמות", unit: "חבילה", price: 69, stock: 0, kind: "bundle", image: img("P5"), parts: [["A4", 1], ["A5", 1], ["A3", 1], ["A2", 1], ["B4", 1]] },
  { code: "P6", name: "הכול כלול", description: "בלי לחשוב פעמיים: כל התאורה וציוד הבמה, אביזרי זוהר ל־50 בנות ופינת צילום מוכנה. מתאים לאירוע הגדול של השנה.", category: "חבילות משתלמות", unit: "חבילה", price: 229, stock: 0, kind: "bundle", image: img("P6"),
    parts: [["A1", 2], ["A2", 1], ["A3", 1], ["A4", 1], ["A5", 1], ["D1", 1], ["B1", 3], ["B2", 1], ["B3", 1], ["B4", 1], ["B5", 1], ["B6", 1], ["C1", 50], ["C2", 50], ["C3", 50]] },
  { code: "P7", name: "3 פנסי פאר לבמה", description: "שלושה פנסי פאר RGB במחיר מוזל, לבמה מוארת מכל הכיוונים.", category: "חבילות משתלמות", unit: "סט של 3", price: 30, stock: 0, kind: "bundle", image: img("B1"), parts: [["B1", 3]] },
  // Ambient lighting
  { code: "A1", name: "וילון אורות 600 לד", description: "הפריט שהופך אולם רגיל לאולם חגיגי. וילון של חוטי אור שנתלה מקצה לקצה ויוצר קיר שלם של נקודות אור מנצנצות, עם 8 מצבי תאורה. 600 נורות, 6×3 מטר, לתלייה בפנים ובחוץ.", category: "תאורת אווירה", unit: "יחידה", price: 20, stock: 4, kind: "rent", image: img("A1") },
  { code: "A2", name: "שרשרת נורות זוהרות", description: "נורות בסגנון וינטג׳ עם חוטי לד זוהרים בתוכן, באור חם ונעים. 8 נורות, 80 נקודות לד, חיבור USB. נתלית מעל שולחנות, בכניסה או בחצר.", category: "תאורת אווירה", unit: "יחידה", price: 12, stock: 1, kind: "rent", image: img("A2") },
  { code: "A3", name: "10 שרשראות פיות בפקק", description: "10 פקקים, ובכל אחד שרשרת נורות זעירות שנכנסת לבקבוק או לצנצנת. תוך דקה מקבלים מרכזי שולחן מנצנצים. סוללות כלולות.", category: "תאורת אווירה", unit: "חבילה של 10", price: 8, stock: 1, kind: "rent", image: img("A3") },
  { code: "A4", name: "כדורי ירח זוהרים", description: "שישה כדורי אור בגדלים מדורגים, עם מרקם של ירח ובגווני קשת רכים. לפינת צילום, לקצה הבמה או למרכז השולחן.", category: "תאורת אווירה", unit: "סט של 6", price: 20, stock: 1, kind: "rent", image: img("A4") },
  { code: "A5", name: "50 נרות לד צבעוניים", description: "חמישים נרות לד מהבהבים שמתחלפים בין 7 צבעים. כל הקסם של נרות, בלי אש ובלי דאגה. סוללות כלולות.", category: "תאורת אווירה", unit: "סט של 50", price: 20, stock: 1, kind: "rent", image: img("A5") },
  { code: "D1", name: "ערכת קישוט ניאון", description: "ארבעה וילונות פרנזים מנייר כסף בצבעי ניאון: ורוד, כחול, סגול וירוק. זוהרים באור שחור, מושלמים לרקע במה ולפינת צילום.", category: "תאורת אווירה", unit: "סט של 4", price: 12, stock: 1, kind: "rent", image: img("D1") },
  // Stage
  { code: "B1", name: "פנס פאר לבמה RGB", description: "פנס במה מקצועי עם 18 נוריות צבעוניות. שלט רחוק, או מצב שבו הוא מגיב למוזיקה ומשנה צבע לפי הקצב. 3 פנסים ב־₪30 בחבילת השלישייה.", category: "במה והופעות", unit: "יחידה", price: 12, stock: 3, kind: "rent", image: img("B1") },
  { code: "B2", name: "סט פנסי אור שחור UV", description: "הבסיס לכל מסיבת זוהר: 2 פנסי הצפה UV ופס אור שחור 2.5 מ׳, שמדליקים כל דבר לבן, פלואורסצנטי וזוהר באולם שלם.", category: "במה והופעות", unit: "סט", price: 28, stock: 1, kind: "rent", image: img("B2") },
  { code: "B3", name: "מקרן סטרוב צבעוני", description: "מקרן אפקטים עם 5 עיניים שמפזר אלומות צבע, הבהובים ואור UV על התקרה והקירות. שלט רחוק או הפעלה לפי צליל.", category: "במה והופעות", unit: "יחידה", price: 20, stock: 1, kind: "rent", image: img("B3") },
  { code: "B4", name: "מכונת בועות מוארת", description: "מכונת בועות אוטומטית עם תאורת לד, שממלאת את הבמה בענן בועות צבעוני. זווית מתכווננת. נוזל בועות בתוספות.", category: "במה והופעות", unit: "יחידה", price: 20, stock: 2, kind: "rent", image: img("B4") },
  { code: "B5", name: "כנפי אור זוהרות", description: "כנפי לד לבנות שנפתחות כמו פרפר מואר ברגע שמרימים את הידיים. אורך 110 ס״מ, 3 סוללות AA כלולות.", category: "במה והופעות", unit: "יחידה", price: 16, stock: 1, kind: "rent", image: img("B5") },
  { code: "B6", name: "24 מיקרופונים מנצנצים", description: "סט של 24 מיקרופונים מנצנצים עם ספוג צבעוני, לכל אחת מיקרופון משלה. למקהלה, להצגה ולתמונה קבוצתית.", category: "במה והופעות", unit: "סט של 24", price: 12, stock: 2, kind: "rent", image: img("B6") },
  // Glow for students
  { code: "C1", name: "משקפי ניאון", description: "משקפי תריס בצבעי ניאון עזים, בלי עדשות. זוהרים במיוחד תחת אור שחור.", category: "זוהר לתלמידות", unit: "יחידה", price: 0.8, stock: 48, kind: "rent", image: img("C1") },
  { code: "C2", name: "מקלות סיבים אופטיים", description: "מקל אור עם עשרות סיבים אופטיים שמחליפים צבעים, כמו זיקוק קטן ביד. סוללות כלולות.", category: "זוהר לתלמידות", unit: "יחידה", price: 0.8, stock: 24, kind: "rent", image: img("C2") },
  { code: "C3", name: "כפפות זוהרות", description: "כפפות ירוק ניאון שזוהרות באור שחור. בריקוד ידיים בחושך רואים רק את הכפות זזות.", category: "זוהר לתלמידות", unit: "זוג", price: 0.8, stock: 49, kind: "rent", image: img("C3") },
  { code: "C4", name: "מניפת לד", description: "מניפה מתקפלת עם פסי לד בכל צבעי הקשת. פותחים ומנופפים, ונוצרת קשת אור בתנועה.", category: "זוהר לתלמידות", unit: "יחידה", price: 2.5, stock: 1, kind: "rent", image: img("C4") },
  // Add-ons
  { code: "E1", name: "נוזל בועות", description: "בקבוק מילוי למכונת הבועות.", category: "תוספות", unit: "בקבוק", price: 6, stock: 10, kind: "sale", image: img("E1") },
  { code: "E2", name: "גומיית שיער מאירה", description: "מזכרת שנשארת אצל כל בת.", category: "תוספות", unit: "יחידה", price: 3, stock: 20, kind: "sale" },
  { code: "E3", name: "צמיד זוהר", description: "צמידים צבעוניים לכל המשתתפות. נשארים אצלכן.", category: "תוספות", unit: "יחידה", price: 1.2, stock: 100, kind: "sale", image: img("E3") },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
  business_name: "נדלקים!",
  tagline: "השמחה שלך, באור אחר",
  phone: "054-854-2902",
  email: "brw2902@gmail.com",
  phone2: "053-410-3550",
  email2: "st0534103550@gmail.com",
  admin_emails: "brw2902@gmail.com, st0534103550@gmail.com",
  area: "ביתר עילית · אפשרות הגעה לירושלים ולבית שמש",
  deposit: "100",
  min_order: "50",
  delivery_enabled: "1",
  delivery_fee: "50",
  pickup_address: "",
  pickup_hours: "בתיאום מראש",
  bit_enabled: "1",
  bit_phone: "054-854-2902",
  payment_link: "",
  late_fee: "20",
  catalog_version: "0",
  terms: `אני מאשרת שקיבלתי את הפריטים שבהזמנה במצב תקין, ואני אחראית עליהם מרגע האיסוף ועד ההחזרה.
1. הפריטים יוחזרו עד תאריך ההחזרה שבהזמנה, שלמים, נקיים ובאותה אריזה.
2. על כל יום איחור בהחזרה ייגבו {late_fee} ₪.
3. פריט שאבד, נשבר או חזר לא תקין: ייגבה מחיר הפריט החלופי, ועד גובה זה ניתן לקזז מהפיקדון.
4. הפיקדון ({deposit} ₪) מוחזר לאחר בדיקת הפריטים בהחזרה.
5. השימוש בפריטים לפי ההוראות בלבד, ובהשגחת מבוגר. חלק מהפריטים כוללים חלקים קטנים ואינם מתאימים לילדים מתחת לגיל 3.
6. אין להעביר את הפריטים לצד שלישי.
7. ביטול הזמנה עד 48 שעות לפני האיסוף ללא עלות.`,
};
