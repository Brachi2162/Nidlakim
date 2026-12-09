// A string of LED bulbs that hangs in loops across the top of the hero. Decorative only.
const LED_COLORS = ["#ff4fb8", "#4fe3ff", "#c6ff3d", "#ffc83d", "#a77bff"];

export function Leds() {
  const n = 30, loops = 5;
  return (
    <div className="leds" aria-hidden>
      <svg viewBox="0 0 1000 56" preserveAspectRatio="none">
        <path d={"M0 4 " + Array.from({ length: loops }, (_, i) => `Q ${i * 200 + 100} 44 ${i * 200 + 200} 4`).join(" ")} fill="none" stroke="#3a3e6a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5) / n, t = (x * loops) % 1, y = 4 + 80 * t * (1 - t);
        return <span key={i} className="bulb" style={{ left: `${x * 100}%`, top: `calc(${(y / 56) * 100}% + 2px)`, ["--c" as any]: LED_COLORS[i % LED_COLORS.length], animationDelay: `${(i * 0.37) % 2.6}s` }} />;
      })}
    </div>
  );
}
