"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { readCart, writeCart, announceAdded } from "@/lib/cart";

// "Add to cart", then a −/+ stepper. Shares the cart with the shop and the side cart.
export default function AddToCart({ id, name, max, big, price = 1 }: { id: number; name: string; max: number; big?: boolean; price?: number }) {
  const [q, setQ] = useState(0);
  useEffect(() => {
    const sync = () => setQ(+readCart()[id] || 0);
    sync(); window.addEventListener("cart", sync);
    return () => window.removeEventListener("cart", sync);
  }, [id]);
  const set = (n: number) => {
    n = Math.max(0, Math.min(n, max));
    const c = readCart(); if (n) c[id] = n; else delete c[id];
    writeCart(c); setQ(n);
  };
  if (!(price > 0)) return <a className={"btn addbtn ask" + (big ? " big" : "")} href={`/contact?about=${encodeURIComponent(name)}`}><Icon name="chat" size={18} /> לבירור מחיר</a>;
  if (max <= 0) return <button className={"btn addbtn" + (big ? " big" : "")} disabled>אזל זמנית</button>;
  if (!q) return <button className={"btn pri addbtn" + (big ? " big" : "")} onClick={() => { set(1); announceAdded(name); }}><Icon name="bag" size={18} /> הוספה לסל</button>;
  return (
    <div className="incart">
      <span className="incart-l"><Icon name="check" size={16} /> בסל</span>
      <div className={"stepper" + (big ? " lg" : "")}>
        <button aria-label="פחות" onClick={() => set(q - 1)}>−</button>
        <span aria-live="polite">{q}</span>
        <button aria-label="עוד" disabled={q >= max} onClick={() => set(q + 1)}>+</button>
      </div>
    </div>
  );
}
