"use client";
import { useEffect } from "react";

export default function ReceiptTools({ count, autoPrint }: { count: number; autoPrint: boolean }) {
  useEffect(() => { if (autoPrint && count) setTimeout(() => window.print(), 400); }, [autoPrint, count]);
  return (
    <div className="receipt-tools noprint">
      <b>{count} {count === 1 ? "קבלה" : "קבלות"} להדפסה</b>
      <span style={{ flex: 1 }} />
      <button className="btn pri" onClick={() => window.print()} disabled={!count}>הדפסה / שמירה כ־PDF</button>
      <button className="btn" onClick={() => window.close()}>סגירה</button>
    </div>
  );
}
