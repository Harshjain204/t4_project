/** Lightning visuals for the T4 Mindset design. Decorative only. */

export function Bolt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M13.5 1 4 13.5h6.2L8.8 23 20 9.6h-6.4L13.5 1z" />
    </svg>
  );
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** A jagged bolt from (x1,y1) to (x2,y2) with one fork. */
function boltPath(r: () => number, x1: number, y1: number, x2: number, y2: number, steps = 9) {
  const pts: [number, number][] = [[x1, y1]];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const jitter = (r() - 0.5) * 70;
    pts.push([x1 + (x2 - x1) * t + jitter, y1 + (y2 - y1) * t + (r() - 0.5) * 30]);
  }
  pts.push([x2, y2]);
  const main = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(0)},${y.toFixed(0)}`).join(" ");
  const [fx, fy] = pts[Math.floor(steps / 2)];
  const fork = `M${fx.toFixed(0)},${fy.toFixed(0)} L${(fx + 40 + r() * 40).toFixed(0)},${(fy + 30 + r() * 30).toFixed(0)} L${(fx + 60 + r() * 60).toFixed(0)},${(fy + 90 + r() * 40).toFixed(0)}`;
  return `${main} ${fork}`;
}

/** Field of bolts that flash at staggered intervals. */
export function LightningField({ className = "", seed = 7, count = 4 }: { className?: string; seed?: number; count?: number }) {
  const r = rng(seed);
  const bolts = Array.from({ length: count }, (_, i) => {
    const x = 120 + (i / Math.max(1, count - 1)) * 760 + (r() - 0.5) * 120;
    return { d: boltPath(r, x, -10, x + (r() - 0.5) * 260, 320 + r() * 120), delay: (i * 1.9 + r() * 1.5).toFixed(2), width: 1.4 + r() * 1.4 };
  });
  return (
    <svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {bolts.map((b, i) => (
        <path key={i} d={b.d} className="bolt" style={{ animationDelay: `${b.delay}s` }} fill="none" stroke="rgb(var(--accent-2))" strokeWidth={b.width} strokeLinejoin="bevel" />
      ))}
    </svg>
  );
}
