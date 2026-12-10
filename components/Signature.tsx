"use client";
import { useEffect, useRef } from "react";

// Signature pad: works with a finger on a phone and with a mouse on a computer.
// The signature is kept as drawing coordinates (plain text, in a 600×150 frame), not as a picture:
// filters such as Netfree block sending pictures to sites, and text passes.
const W = 600, H = 150;
type Pt = [number, number];

export function strokesToPath(strokes: Pt[][]) {
  return strokes.filter((s) => s.length).map((s) => "M" + s.map(([x, y]) => `${x} ${y}`).join("L")).join("");
}

export default function Signature({ onChange }: { onChange: (path: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]), drawing = useRef(false);

  const redraw = () => {
    const c = ref.current!, r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    const x = c.getContext("2d")!;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, r.width, r.height);
    x.lineWidth = 2.4; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#0D0F1F";
    const sx = r.width / W, sy = r.height / H;
    for (const s of strokes.current) {
      x.beginPath();
      s.forEach(([px, py], i) => (i ? x.lineTo(px * sx, py * sy) : x.moveTo(px * sx, py * sy)));
      if (s.length === 1) x.lineTo(s[0][0] * sx + 0.1, s[0][1] * sy);
      x.stroke();
    }
  };

  useEffect(() => {
    const c = ref.current!;
    let w = 0;
    // Only resize when the width really changes (on a phone the keyboard and address bar fire resize all the time).
    const fit = () => {
      const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (Math.round(r.width) === w) return;
      w = Math.round(r.width);
      c.width = r.width * d; c.height = r.height * d;
      redraw();
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const pos = (e: React.PointerEvent): Pt => {
    const r = ref.current!.getBoundingClientRect();
    const cl = (v: number, m: number) => Math.max(0, Math.min(m, Math.round(v)));
    return [cl(((e.clientX - r.left) / r.width) * W, W), cl(((e.clientY - r.top) / r.height) * H, H)];
  };
  const down = (e: React.PointerEvent) => { ref.current!.setPointerCapture(e.pointerId); drawing.current = true; strokes.current.push([pos(e)]); redraw(); };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const s = strokes.current[strokes.current.length - 1], p = pos(e), l = s[s.length - 1];
    if (p[0] === l[0] && p[1] === l[1]) return;
    s.push(p); redraw();
  };
  const up = () => { if (!drawing.current) return; drawing.current = false; onChange(strokesToPath(strokes.current)); };
  const clear = () => { strokes.current = []; redraw(); onChange(""); };

  return (
    <div>
      <canvas ref={ref} aria-label="משטח חתימה" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        style={{ width: "100%", height: 150, background: "#F4F5FB", borderRadius: 12, touchAction: "none", cursor: "crosshair", display: "block" }} />
      <div className="row" style={{ justifyContent: "space-between", marginTop: 6 }}>
        <span className="mut" style={{ fontSize: 13 }}>חתמי כאן באצבע או בעכבר</span>
        <button type="button" className="btn sm" onClick={clear}>ניקוי</button>
      </div>
    </div>
  );
}
