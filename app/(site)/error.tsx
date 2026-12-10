"use client";
import { useEffect, useState } from "react";
import { reloadOnce } from "@/lib/recover";

// Instead of the blank "Application error" screen: a calm message, a way back, and the error text for support.
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [reloading, setReloading] = useState(false);
  useEffect(() => { console.error(error); if (reloadOnce(error)) setReloading(true); }, [error]);
  return (
    <main className="wrap" style={{ maxWidth: 640, padding: "70px 16px", textAlign: "center" }}>
      <div className="card" style={{ padding: "32px clamp(18px, 5vw, 40px)", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>{reloading ? "רגע, מרעננים…" : "משהו לא נטען כמו שצריך"}</h1>
        {!reloading && <>
          <p style={{ margin: 0 }}>אם שלחת הזמנה, היא נשמרה, ואישור נשלח אלייך למייל. אפשר לנסות שוב, או לחזור לקטלוג.</p>
          <div className="row" style={{ gap: 10, justifyContent: "center" }}>
            <button className="btn pri" onClick={() => { reset(); window.location.reload(); }}>לנסות שוב</button>
            <a className="btn" href="/">לדף הבית</a>
          </div>
          <small className="mut" dir="ltr" style={{ fontSize: 12, wordBreak: "break-word" }}>{error.digest ? `#${error.digest} · ` : ""}{String(error.message || error).slice(0, 200)}</small>
        </>}
      </div>
    </main>
  );
}
