import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "נדלקים! · השכרת אביזרי אור וזוהר",
  description: "השכרת תאורה, אביזרי זוהר וציוד במה למסיבות, לבתי ספר ולאירועים. בוחרים תאריך, רואים מה זמין ומזמינים.",
};
export const viewport: Viewport = { themeColor: "#0D0F1F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800&family=Rubik:wght@600;700;800&family=Secular+One&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
