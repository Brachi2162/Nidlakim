import { revalidatePath } from "next/cache";
import { sql, getSettings } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return deny();
  return Response.json({ settings: await getSettings(), mail: !!process.env.BREVO_API_KEY });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return deny();
  await getSettings();
  const b = await req.json();
  for (const k of Object.keys(DEFAULT_SETTINGS))
    if (typeof b[k] === "string") await sql`insert into settings (key, value) values (${k}, ${b[k].slice(0, 5000)}) on conflict (key) do update set value = excluded.value`;
  revalidatePath("/", "layout"); // the stored pages show the new details right away
  return Response.json({ ok: true });
}
