import Link from "next/link";
import AddToCart from "./AddToCart";

export const per = (p: { kind: string; price: number }) => p.kind === "sale" ? "לקנייה" : p.kind === "bundle" ? "לחבילה" : p.price < 5 ? "ליחידה" : "להשכרה";

// A small product card with a link to the product page and "add to cart".
export default function MiniCard({ p }: { p: any }) {
  return (
    <article className="pcard mini">
      <Link href={`/product/${p.code}`} className="ph" aria-label={p.name}>
        {p.image ? <img src={p.image} alt="" loading="lazy" style={{ display: "block", width: "100%", aspectRatio: "1", objectFit: "cover" }} /> : <div className="pp-noimg sm">{p.code}</div>}
      </Link>
      <div className="pbody">
        <h3><Link href={`/product/${p.code}`}>{p.name}</Link></h3>
        <div className="pmeta">{p.price > 0 ? <span className="pprice">₪{p.price}<small> {per(p)}</small></span> : <span className="soon">המחיר בקרוב</span>}</div>
        <AddToCart id={p.id} name={p.name} max={p.kind === "bundle" ? 99 : p.stock} price={p.price} />
      </div>
    </article>
  );
}
