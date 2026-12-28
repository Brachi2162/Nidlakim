import { notFound } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";
import AddToCart from "@/components/AddToCart";
import ProductAvail from "@/components/ProductAvail";
import MiniCard, { per } from "@/components/MiniCard";
import Gallery from "@/components/Gallery";
import { sql, ready, imageSrc, getSettings } from "@/lib/db";
import { hrefForCat } from "@/lib/cats";

// Stored ready-made and refreshed every 5 minutes (and at once after a change in management).
export const revalidate = 300;

// Products that don't run on batteries (glow-in-the-dark, dummies), on top of everything in "תוספות".
const NO_POWER = new Set(["N13", "N21"]);
const cols = `id, code, name, description, category, unit, price::float, kind, stock, image_url, images, image is not null as has_image, extract(epoch from updated_at)::bigint::text as updated`;
async function load(code: string) {
  await ready();
  const [p]: any[] = await sql.unsafe(`select ${cols} from products where active and upper(code) = upper($1)`, [code]);
  if (!p) return null;
  const parts = p.kind === "bundle" ? await sql`select b.qty, p.code, p.name from bundle_items b join products p on p.id = b.product_id where b.bundle_id = ${p.id} order by p.code` : [];
  const related = await sql.unsafe(`select ${cols} from products where active and id <> $1 and kind <> 'bundle' and category = $2 order by sort, id limit 4`, [p.id, p.category]);
  const main = imageSrc(p as any);
  // A photo uploaded in management comes first, then the product's photos from every angle.
  const gallery = Array.from(new Set([...(p.has_image ? [main] : []), ...((p.images as string[]) || []), ...(main ? [main] : [])])).filter(Boolean);
  return { p: { ...p, image: main, gallery }, parts, related: related.map((r: any) => ({ ...r, image: imageSrc(r) })) };
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const d = await load((await params).code).catch(() => null);
  return d ? { title: `${d.p.name} · נדלקים!`, description: d.p.description } : { title: "נדלקים!" };
}

export default async function Product({ params }: { params: Promise<{ code: string }> }) {
  const d = await load(decodeURIComponent((await params).code));
  if (!d) notFound();
  const { p, parts, related } = d;
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  return (
    <main className="wrap product-page">
      <nav className="crumbs" aria-label="מיקום באתר">
        <a href="/">ראשי</a> / <a href="/shop">קטלוג</a> / <a href={hrefForCat(p.category)}>{p.category}</a> / <span>{p.name}</span>
      </nav>
      <div className="pp">
        {p.gallery.length ? <Gallery images={p.gallery} name={p.name} badge={p.kind === "bundle" ? "חבילה" : p.kind === "sale" ? "נשאר אצלכן" : undefined} />
          : <div className="pp-media"><div className="pp-noimg">{p.code}</div></div>}
        <div className="pp-info">
          <a className="pp-cat" href={hrefForCat(p.category)}>{p.category}</a>
          <h1>{p.name}</h1>
          {p.price > 0 ? <div className="pp-price">₪{p.price}<small> {per(p)}</small></div> : <div className="pp-price soon">המחיר בקרוב</div>}
          <p className="pp-desc">{p.description}</p>
          {parts.length > 0 && (
            <div className="pp-parts">
              <b>מה בחבילה</b>
              <ul>{parts.map((x: any) => <li key={x.code}><Link href={`/product/${x.code}`}>{x.qty > 1 ? `${x.qty} × ` : ""}{x.name}</Link></li>)}</ul>
            </div>
          )}
          <dl className="pp-facts">
            {p.kind !== "bundle" && <><dt>יחידה</dt><dd>{p.unit}</dd></>}
            <dt>מק״ט</dt><dd>{p.code}</dd>
          </dl>
          {p.price > 0 ? <ProductAvail id={p.id} stock={p.stock} bundle={p.kind === "bundle"} />
            : <p className="pavail"><span>מוצר חדש בקטלוג. המחיר יעודכן בקרוב, ובינתיים אפשר לברר אצלנו מחיר וזמינות.</span></p>}
          <div className="pp-buy"><AddToCart id={p.id} name={p.name} max={p.kind === "bundle" ? 99 : p.stock} price={p.price} big /></div>
          <ul className="pp-perks">
            {!NO_POWER.has(p.code) && p.category !== "תוספות" && <li><Icon name="battery" size={18} /> סוללות כלולות, הכול מגיע מוכן להדלקה</li>}
            <li><Icon name="pin" size={18} /> איסוף מ{s.area ? s.area.split("·")[0].trim() : "ביתר עילית"}{["1", "true"].includes(s.delivery_enabled) ? ", או משלוח" : ""}</li>
            {+s.deposit > 0 && <li><Icon name="lock" size={18} /> פיקדון ₪{s.deposit} באיסוף, שחוזר אחרי בדיקת הציוד</li>}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 40 }}>
          <div className="sec-title"><div><h2>עוד מ{p.category}</h2></div><a className="btn" href={hrefForCat(p.category)}>לכל הקטגוריה ←</a></div>
          <div className="mini-grid">{related.map((r: any) => <MiniCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </main>
  );
}
