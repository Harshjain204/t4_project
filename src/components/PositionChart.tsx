import type { TradeIdea } from "@/lib/types";
import { ideaMetrics, price } from "@/lib/ideas";

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function hash(s: string) {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647;
  return h || 1;
}

/**
 * A long/short position drawing like the one on a trading chart: green-blue reward zone,
 * red risk zone, and a stylised price path to where the trade ended. Used when no chart
 * screenshot was uploaded. Decorative, not real price data.
 */
export default function PositionChart({ idea }: { idea: TradeIdea }) {
  const m = ideaMetrics(idea);
  const W = 400, H = 225, top = 22, bottom = H - 22, x0 = 16, x1 = 268;
  const pad = m.risk * 0.35;
  const lo = Math.min(idea.stop, idea.target) - pad;
  const hi = Math.max(idea.stop, idea.target) + pad;
  const y = (p: number) => bottom - ((p - lo) / (hi - lo)) * (bottom - top);

  const yE = y(idea.entry), yS = y(idea.stop), yT = y(idea.target);
  const zoneX = x0 + (x1 - x0) * 0.42;

  // Price path: drifts toward the entry, then moves toward the exit (or hovers near entry while open).
  const r = rng(hash(idea.id + idea.title));
  const end = m.exit ?? idea.entry + (idea.target - idea.entry) * 0.25;
  const pts: [number, number][] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    let p: number;
    if (x < zoneX) {
      const from = idea.entry + (idea.direction === "long" ? -1 : 1) * m.risk * 0.6;
      p = from + (idea.entry - from) * ((x - x0) / (zoneX - x0));
    } else {
      p = idea.entry + (end - idea.entry) * Math.pow((x - zoneX) / (x1 - zoneX), 0.8);
    }
    const noise = i === steps || x >= zoneX - 1 && x <= zoneX + 1 ? 0 : (r() - 0.5) * m.risk * 0.45;
    pts.push([x, y(Math.min(hi, Math.max(lo, p + noise)))]);
  }
  const path = pts.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)},${yy.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];

  const label = (yy: number, text: string, color: string) => (
    <g key={text}>
      <rect x={x1 + 8} y={yy - 9} width={W - x1 - 14} height={18} rx={2} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.6} />
      <text x={x1 + 14} y={yy + 4} fontSize={10.5} fontFamily="var(--font-mono)" fill="rgb(var(--text))">
        {text}
      </text>
    </g>
  );
  const blue = "rgb(var(--up))", red = "rgb(var(--down))", muted = "rgb(var(--muted))";

  // Keep the three price tags from overlapping on very wide or tight setups.
  const labels = [
    { y: yT, text: `TP ${price(idea.target)}`, color: blue },
    { y: yE, text: `EN ${price(idea.entry)}`, color: muted },
    { y: yS, text: `SL ${price(idea.stop)}`, color: red },
  ].sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].y, labels[i - 1].y + 20);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={`${idea.direction} position: entry ${price(idea.entry)}, stop ${price(idea.stop)}, target ${price(idea.target)}`}>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} x2={W} y1={top + f * (bottom - top)} y2={top + f * (bottom - top)} stroke="rgb(var(--border))" strokeOpacity={0.5} strokeDasharray="3 6" />
      ))}
      <rect x={zoneX} width={x1 - zoneX} y={Math.min(yE, yT)} height={Math.abs(yT - yE)} fill={blue} fillOpacity={0.14} />
      <rect x={zoneX} width={x1 - zoneX} y={Math.min(yE, yS)} height={Math.abs(yS - yE)} fill={red} fillOpacity={0.14} />
      <line x1={zoneX} x2={x1} y1={yT} y2={yT} stroke={blue} strokeWidth={1.2} />
      <line x1={zoneX} x2={x1} y1={yS} y2={yS} stroke={red} strokeWidth={1.2} />
      <line x1={x0} x2={x1} y1={yE} y2={yE} stroke={muted} strokeWidth={1} strokeDasharray="4 4" />
      <path d={path} fill="none" stroke="rgb(var(--accent-2))" strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={3.5} fill="rgb(var(--accent-2))" />
      {labels.map((l) => label(l.y, l.text, l.color))}
    </svg>
  );
}
