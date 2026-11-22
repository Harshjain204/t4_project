/** Decorative candlestick art. It is NOT market data, just a seeded random walk for visual flavor. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export default function CandleArt({ count = 48, className = "" }: { count?: number; className?: string }) {
  const r = rng(42);
  const w = 1000, h = 300, step = w / count;
  let price = 150;
  const candles = Array.from({ length: count }, (_, i) => {
    const open = price;
    const drift = 1.4; // gentle uptrend
    const close = open + (r() - 0.42) * 22 + drift;
    const high = Math.max(open, close) + r() * 10;
    const low = Math.min(open, close) - r() * 10;
    price = close;
    return { i, open, close, high, low };
  });
  const min = Math.min(...candles.map((c) => c.low)), max = Math.max(...candles.map((c) => c.high));
  const y = (v: number) => h - ((v - min) / (max - min)) * (h - 20) - 10;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      {candles.map((c) => {
        const up = c.close >= c.open;
        const x = c.i * step + step / 2;
        const color = up ? "rgb(var(--up))" : "rgb(var(--down))";
        return (
          <g key={c.i} opacity={0.15 + (c.i / count) * 0.55}>
            <line x1={x} x2={x} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth={1.5} />
            <rect x={x - step * 0.3} width={step * 0.6} y={y(Math.max(c.open, c.close))} height={Math.max(2, Math.abs(y(c.open) - y(c.close)))} fill={color} rx={1} />
          </g>
        );
      })}
    </svg>
  );
}
