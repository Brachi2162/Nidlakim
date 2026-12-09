// Every category has its own address.
export const CATS: { slug: string; name: string; info: string; color: string }[] = [
  { slug: "lighting", name: "תאורת אווירה", info: "וילונות לד, שרשראות ונרות שהופכים כל אולם לחלום", color: "#ffc83d" },
  { slug: "stage", name: "במה והופעות", info: "פנסי במה, אור שחור, בועות ואביזרי הופעה", color: "#4fe3ff" },
  { slug: "glow", name: "זוהר לתלמידות", info: "אביזרים אישיים לכל משתתפת, במחיר ליחידה", color: "#c6ff3d" },
  { slug: "extras", name: "תוספות", info: "קטנות שעושות את ההבדל, ונשארות אצלכן", color: "#a77bff" },
];
export const PACKAGES = "חבילות משתלמות";
export const catBySlug = (s: string) => CATS.find((c) => c.slug === s);
export const hrefForCat = (name: string) => (name === PACKAGES ? "/packages" : name === "הכול" ? "/shop" : `/shop/${CATS.find((c) => c.name === name)?.slug ?? ""}`);
