"use client";
import { useEffect } from "react";
import { reloadOnce } from "@/lib/recover";

// The last line of defence, when even the page frame failed to load.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => { console.error(error); reloadOnce(error); }, [error]);
  return (
    <html lang="he" dir="rtl">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#07060F", color: "#fff", fontFamily: "Heebo, Arial, sans-serif", textAlign: "center", padding: 16 }}>
        <div>
          <h1 style={{ fontSize: 24 }}>משהו לא נטען כמו שצריך</h1>
          <p>אם שלחת הזמנה, היא נשמרה, ואישור נשלח אלייך למייל.</p>
          <p><button onClick={() => window.location.reload()} style={{ font: "inherit", padding: "10px 22px", borderRadius: 12, border: 0, background: "#E2288F", color: "#fff", cursor: "pointer" }}>לנסות שוב</button></p>
          <small dir="ltr" style={{ opacity: .5, fontSize: 12 }}>{error.digest ? `#${error.digest} · ` : ""}{String(error.message || error).slice(0, 200)}</small>
        </div>
      </body>
    </html>
  );
}
