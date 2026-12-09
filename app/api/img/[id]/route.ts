import { sql, ready } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await ready();
  const [p] = await sql`select image, image_type from products where id = ${Number((await params).id) || 0}`;
  if (!p?.image) return new Response("not found", { status: 404 });
  return new Response(p.image, { headers: { "content-type": p.image_type || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
}
