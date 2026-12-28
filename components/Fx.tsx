"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

// Little touches on every page: things rise in while scrolling, a neon progress line, stars when adding to the cart,
// the cart button jumps, and a "back to top" button. Nothing moves for anyone who asked their device for less motion.
const REVEAL = ".section .sec-title, .pcard, .bcard, .occ, .trust .it, .how .card, .cat-tile, .cta-band, .pp-info > *, .faq details, .dl-card, .card";
const COLORS = ["#ee4f9c", "#5fd4e8", "#c6ff3d", "#ffc83d", "#a77bff"];

export default function Fx() {
  const path = usePathname();
  const [top, setTop] = useState(false);

  // rise-in on scroll (also for cards the shop draws later)
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("fx");
    if (calm || !("IntersectionObserver" in window)) { document.documentElement.classList.add("fx-calm"); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const seen = new WeakSet<Element>();
    const scan = () => {
      const groups = new Map<Element, number>();
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (seen.has(el) || el.closest(".drawer, .modal-back, .site-head, .hero")) return;
        seen.add(el);
        const p = el.parentElement!, n = groups.get(p) || 0; groups.set(p, n + 1);
        (el as HTMLElement).style.setProperty("--d", `${Math.min(n, 7) * 70}ms`);
        el.classList.add("rv");
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.92) requestAnimationFrame(() => el.classList.add("in")); else io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [path]);

  // cards tilt toward the mouse; the hero's spotlight follows it
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const t = e.target as Element | null;
        const card = t?.closest?.(".pcard, .bcard, .occ") as HTMLElement | null;
        document.querySelectorAll(".tilting").forEach((c) => { if (c !== card) { c.classList.remove("tilting"); (c as HTMLElement).style.removeProperty("--rx"); (c as HTMLElement).style.removeProperty("--ry"); } });
        if (card) {
          const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          card.classList.add("tilting");
          card.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`); card.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
          card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`); card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
        }
        const hero = t?.closest?.(".hero") as HTMLElement | null;
        if (hero) { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", `${e.clientX - r.left}px`); hero.style.setProperty("--my", `${e.clientY - r.top}px`); }
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  // neon progress line + "back to top"
  useEffect(() => {
    const bar = document.getElementById("fx-progress");
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      setTop(scrollY > 900);
    };
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, [path]);

  // stars where the customer clicked "add to cart", and a jump of the cart button
  useEffect(() => {
    let x = innerWidth / 2, y = innerHeight / 2;
    const down = (e: PointerEvent) => { x = e.clientX; y = e.clientY; };
    const burst = () => {
      const btn = document.querySelector(".cartbtn");
      if (btn) { btn.classList.remove("bump"); void (btn as HTMLElement).offsetWidth; btn.classList.add("bump"); }
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < 14; i++) {
        const s = document.createElement("span");
        s.className = "spark"; s.textContent = i % 3 ? "✦" : "★";
        const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4, dist = 40 + Math.random() * 46;
        s.style.cssText = `left:${x}px;top:${y}px;color:${COLORS[i % COLORS.length]};--tx:${Math.cos(a) * dist}px;--ty:${Math.sin(a) * dist - 20}px;--r:${Math.random() * 180 - 90}deg;font-size:${10 + Math.random() * 10}px`;
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 900);
      }
    };
    addEventListener("pointerdown", down, true); addEventListener("cart-added", burst);
    return () => { removeEventListener("pointerdown", down, true); removeEventListener("cart-added", burst); };
  }, []);

  return (
    <>
      <div className="fx-progress" aria-hidden><span id="fx-progress" /></div>
      <div className="floaters" aria-hidden>
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} className={["st", "dot", "ring", "st"][i % 4]} style={{ left: `${(i * 61) % 100}%`, animationDelay: `${-(i * 2.3) % 26}s`, animationDuration: `${20 + (i % 5) * 4}s`, ["--c" as any]: COLORS[i % COLORS.length], ["--s" as any]: `${8 + (i % 4) * 5}px` }}>{i % 4 === 0 || i % 4 === 3 ? "✦" : ""}</i>
        ))}
      </div>
      <button className={"to-top" + (top ? " show" : "")} onClick={() => scrollTo({ top: 0, behavior: "smooth" })} aria-label="חזרה למעלה" tabIndex={top ? 0 : -1}>
        <Icon name="arrow" size={20} style={{ transform: "rotate(90deg)" }} />
      </button>
    </>
  );
}
