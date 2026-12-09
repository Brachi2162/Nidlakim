import { ready } from "@/lib/db";
import { customerByEmail, startSession } from "@/lib/customer";

export const dynamic = "force-dynamic";

// Checks the Google sign-in token with Google itself, and that it was issued to this site.
export async function POST(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return Response.json({ error: "כניסה עם Google עוד לא הוגדרה" }, { status: 400 });
  const { credential } = await req.json().catch(() => ({}));
  if (typeof credential !== "string" || credential.length > 5000) return Response.json({ error: "בקשה לא תקינה" }, { status: 400 });
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(credential));
  const t = await r.json().catch(() => ({}));
  if (!r.ok || t.aud !== clientId || !["accounts.google.com", "https://accounts.google.com"].includes(t.iss)
      || !(t.email_verified === true || t.email_verified === "true") || !t.email || Number(t.exp) * 1000 < Date.now())
    return Response.json({ error: "הכניסה עם Google לא אושרה. נסי שוב." }, { status: 401 });
  await ready();
  await startSession(await customerByEmail(String(t.email).toLowerCase(), { name: t.name || "", google_sub: t.sub }));
  return Response.json({ ok: true });
}
