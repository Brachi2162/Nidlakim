"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

const heDate = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "numeric" });

// On a product page: how many are free on the dates the customer picked in the shop.
export default function ProductAvail({ id, stock, bundle }: { id: number; stock: number; bundle?: boolean }) {
  const [d, setD] = useState<{ event: string; pickup: string; ret: string } | null>(null);
  const [free, setFree] = useState<number | null>(null);
  useEffect(() => {
    let x: any = null; try { x = JSON.parse(localStorage.getItem("dates") || "null"); } catch {}
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
    if (!x?.event || x.event < today || !x.pickup || !x.ret) return;
    setD(x);
    fetch(`/api/catalog?from=${x.pickup}&to=${x.ret}`).then((r) => r.json())
      .then((r) => { const p = (r.products || []).find((p: any) => p.id === id); if (p) setFree(p.available); }).catch(() => {});
  }, [id]);
  return (
    <div className="pavail">
      <Icon name="calendar" size={18} />
      {d ? (free === null ? <span>בודקת זמינות לאירוע ב־{heDate(d.event)}…</span>
        : free > 0 ? <span><b className="ok">פנוי: {free}</b> לאירוע ב־{heDate(d.event)}</span>
        : <span><b className="no">תפוס</b> בתאריכים של האירוע ב־{heDate(d.event)}</span>)
        : <span>{bundle ? "בחרי תאריך כדי לראות אם החבילה פנויה." : `יש במלאי ${stock}. בחרי תאריך כדי לראות כמה פנוי.`}</span>}
      <a href="/shop#dates">{d ? "שינוי תאריך" : "בחירת תאריך"}</a>
    </div>
  );
}
