"use client";
import { useEffect, useRef } from "react";

// Signature pad: works with a finger on a phone and with a mouse on a computer.
export default function Signature({ onChange }: { onChange: (png: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false), drew = useRef(false), last = useRef<[number, number] | null>(null);

  useEffect(() => {
    const c = ref.current!;
    let w = 0;
    // Only resize when the width really changes (on a phone the keyboard and address bar fire resize all the time), and keep what was drawn.
    const fit = () => {
      const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (Math.round(r.width) === w) return;
      w = Math.round(r.width);
      const old = drew.current ? c.toDataURL("image/png") : "";
      c.width = r.width * d; c.height = r.height * d;
      const x = c.getContext("2d")!; x.scale(d, d); x.lineWidth = 2.4; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#0D0F1F";
      if (old) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, r.width, r.height); onChange(c.toDataURL("image/png")); }; im.src = old; }
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [onChange]);

  const pos = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: React.PointerEvent) => { ref.current!.setPointerCapture(e.pointerId); drawing.current = true; last.current = pos(e); };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const x = ref.current!.getContext("2d")!, p = pos(e), l = last.current!;
    x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(p[0], p[1]); x.stroke(); last.current = p; drew.current = true;
  };
  const up = () => { if (!drawing.current) return; drawing.current = false; if (drew.current) onChange(ref.current!.toDataURL("image/png")); };
  const clear = () => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); drew.current = false; onChange(""); };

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
