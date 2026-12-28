"use client";
import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import { readJson, foreignReply } from "@/lib/readJson";

const IDEAS = ["שלט 'מזל טוב' מואר", "אותיות ומספרים מאירים", "מכונת עשן נמוך", "רחבת ריקודים מוארת", "שער בלונים מואר", "חישוקי לד לריקוד"];

export default function Contact() {
  const [kind, setKind] = useState<"message" | "idea">("message");
  const [f, setF] = useState({ name: "", contact: "", text: "", website: "" });
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [err, setErr] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("kind") === "idea") setKind("idea");
    const about = (q.get("about") || "").slice(0, 120);
    if (about) setF((x) => ({ ...x, text: x.text || `שלום, אשמח לשמוע מה המחיר של "${about}" ואם הוא פנוי לתאריך שלי.` }));
    fetch("/api/auth/me").then((r) => r.json()).then((d) => d.customer && setF((x) => ({ ...x, name: x.name || d.customer.name, contact: x.contact || d.customer.phone || d.customer.email }))).catch(() => {});
  }, []);
  if (done) return (
    <div className="card" style={{ padding: 30, textAlign: "center" }}>
      <div className="bigicon"><Icon name={kind === "idea" ? "bulb" : "check"} size={30} /></div>
      <h2 style={{ margin: "6px 0" }}>{kind === "idea" ? "תודה על הרעיון!" : "ההודעה נשלחה"}</h2>
      <p className="mut">{kind === "idea" ? "נבדוק אותו, ואולי הוא יופיע בקטלוג הבא." : "נחזור אלייך בהקדם."}</p>
      <button className="btn" onClick={() => { setDone(false); setF({ ...f, text: "" }); }}>שליחת הודעה נוספת</button>
    </div>
  );
  return (
    <form className="card" style={{ padding: 24, display: "grid", gap: 14 }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr("");
      try { const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, kind }) });
        const d = await readJson(r); if (!r.ok) throw new Error(d.error || "שגיאה"); setDone(true); } catch (x: any) { setErr(x.message); } setBusy(false); }}>
      <div className="chipnav" role="tablist" aria-label="סוג פנייה">
        <button type="button" role="tab" aria-selected={kind === "message"} aria-pressed={kind === "message"} onClick={() => setKind("message")}><Icon name="chat" size={18} /> הודעה</button>
        <button type="button" role="tab" aria-selected={kind === "idea"} aria-pressed={kind === "idea"} onClick={() => setKind("idea")}><Icon name="bulb" size={18} /> רעיון למשהו להשכיר</button>
      </div>
      <div className="grid2">
        <label className="f">שם{kind === "idea" && " (לא חובה)"}<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label className="f">טלפון או מייל{kind === "message" ? " *" : " (לא חובה)"}<input value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} dir="ltr" style={{ textAlign: "right" }} /></label>
      </div>
      {kind === "idea" && <div><span style={{ fontSize: 14, color: "var(--soft)", fontWeight: 500 }}>רעיונות שאחרות כבר ביקשו (אפשר ללחוץ):</span>
        <div className="row" style={{ gap: 6, marginTop: 6 }}>{IDEAS.map((i) => <button type="button" key={i} className="chip" style={{ border: "1px solid var(--line2)", cursor: "pointer" }} onClick={() => setF({ ...f, text: f.text ? f.text + ", " + i : i })}>+ {i}</button>)}</div></div>}
      <label className="f">{kind === "idea" ? "מה היית רוצה שנשכיר? למה זה מתאים, לאיזה אירוע?" : "ההודעה"} *
        <textarea rows={6} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
      <input name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} tabIndex={-1} autoComplete="off" aria-hidden className="sr" />
      {err && <p className="err" style={{ margin: 0 }} role="alert">{err}</p>}
      <button className="btn pri" disabled={busy || f.text.trim().length < 3}>{busy ? "שולחת…" : kind === "idea" ? "שליחת הרעיון" : "שליחת ההודעה"}</button>
    </form>
  );
}
