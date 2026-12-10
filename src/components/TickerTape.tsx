import type { Payout } from "@/lib/types";
import { money } from "@/lib/stats";

/** Scrolling tape of his most recent payouts. These are real entries, not fake prices. */
export default function TickerTape({ payouts }: { payouts: Payout[] }) {
  const recent = payouts.filter((p) => !p.lifetime).slice(0, 14);
  if (!recent.length) return null;
  const items = [...recent, ...recent];
  return (
    <div className="relative overflow-hidden border-y border-line bg-surface/70 py-3 font-mono text-sm" aria-label="Recent payouts">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {items.map((p, i) => (
          <span key={`${p.id}-${i}`} className="flex items-center gap-3 whitespace-nowrap" aria-hidden={i >= recent.length}>
            <span className="text-muted">PAYOUT</span>
            <span className="font-semibold text-fg">{p.firm.toUpperCase()}</span>
            <span className="text-up">▲ {money(p.amount)}</span>
            {p.account_size && <span className="text-muted">{p.account_size}</span>}
            <span className="text-line">│</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-bg to-transparent" />
    </div>
  );
}
