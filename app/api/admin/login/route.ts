import { cookies } from "next/headers";
import { checkPassword, adminToken } from "@/lib/auth";
import { endSession } from "@/lib/customer";

const tries = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for") || "x";
  const t = tries.get(ip);
  if (t && t.until > Date.now()) return Response.json({ error: "יותר מדי ניסיונות. נסי שוב בעוד כמה דקות." }, { status: 429 });
  const { password } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) return Response.json({ error: "לא הוגדרה סיסמת ניהול (ADMIN_PASSWORD)" }, { status: 500 });
  if (!checkPassword(String(password || ""))) {
    const n = (t?.n || 0) + 1;
    tries.set(ip, { n, until: n >= 5 ? Date.now() + 15 * 60_000 : 0 });
    return Response.json({ error: "סיסמה שגויה" }, { status: 401 });
  }
  tries.delete(ip);
  (await cookies()).set("adm", adminToken(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return Response.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete("adm");
  await endSession();
  return Response.json({ ok: true });
}
