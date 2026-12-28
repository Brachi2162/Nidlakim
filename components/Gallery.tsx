"use client";
import { useState } from "react";

// Product photos: one large, small ones underneath to switch between them.
export default function Gallery({ images, name, badge }: { images: string[]; name: string; badge?: string }) {
  const [i, setI] = useState(0);
  const labels = ["מלפנים", "מהצד", "מלמעלה", "מקרוב"];
  return (
    <div className="gallery">
      <div className="pp-media">
        <img src={images[i]} alt={`${name}${images.length > 1 ? ` · ${labels[i] || i + 1}` : ""}`} />
        {badge && <span className="tag sale">{badge}</span>}
      </div>
      {images.length > 1 && (
        <div className="thumbs" role="tablist" aria-label="תמונות המוצר">
          {images.map((src, n) => (
            <button key={src} role="tab" aria-selected={n === i} aria-label={labels[n] || `תמונה ${n + 1}`} onClick={() => setI(n)}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
