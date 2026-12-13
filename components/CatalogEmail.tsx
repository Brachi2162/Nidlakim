"use client";
import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import { readJson, foreignReply } from "@/lib/readJson";

export default function CatalogEmail() {
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [err, setErr] = useState(""), [hp, setHp] = useState("");
  useEffect(() => { fetch("/api/auth/me").then((r) => r.json()).then((d) => d.customer && setEmail((e) => e || d.customer.email)).catch(() => {}); }, []);
  return (
    <form style={{ display: "grid", gap: 10, borderTop: "1px solid var(--line)", paddingTop: 18 }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr(""); setMsg("");
      try { const r = await fetch("/api/catalog-email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, website: hp }) });
        const d = await readJson(r); if (!r.ok) throw new Error(d.error || "שגיאה"); setMsg(`שלחנו את הקטלוג ל־${email}. אם הוא לא מגיע תוך כמה דקות, כדאי לבדוק בספאם.`); } catch (x: any) { setErr(x.message); }
      setBusy(false); }}>
      <label className="f">או שלחו לי את הקטלוג למייל
        <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" dir="ltr" style={{ textAlign: "right" }} />
          <button className="btn cyan" disabled={busy || !email} style={{ flex: "none" }}>{busy ? "שולחת…" : <><Icon name="send" size={18} /> שליחה</>}</button>
        </div>
      </label>
      <input className="sr" tabIndex={-1} aria-hidden autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
      {msg && <p className="ok" style={{ margin: 0 }} role="status">{msg}</p>}
      {err && <p className="err" style={{ margin: 0 }} role="alert">{err}</p>}
    </form>
  );
}
