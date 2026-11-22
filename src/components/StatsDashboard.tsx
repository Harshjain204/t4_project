import type { Settings } from "@/lib/types";
import { fmtDate, usd, type Stats } from "@/lib/stats";
import SectionHeader from "./SectionHeader";

function EquityCurve({ curve }: { curve: Stats["curve"] }) {
  if (curve.length < 2) {
    return <div className="flex h-64 items-center justify-center text-muted">Add at least two payouts to draw the curve.</div>;
  }
  const W = 800, H = 280, P = 8;
  const max = curve[curve.length - 1].cumulative;
  const pts = curve.map((c, i) => [P + (i / (curve.length - 1)) * (W - 2 * P), H - P - (c.cumulative / max) * (H - 2 * P)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0]},${H - P} L${pts[0][0]},${H - P} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-64 w-full md:h-72" role="img" aria-label={`Cumulative payouts growing to ${usd(max)}`}>
      <defs>
        <linearGradient id="eq-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.35" />
          <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={P} x2={W - P} y1={P + f * (H - 2 * P)} y2={P + f * (H - 2 * P)} stroke="rgb(var(--border))" strokeDasharray="4 6" />
      ))}
      <path d={area} fill="url(#eq-fill)" />
      <path d={line} fill="none" stroke="rgb(var(--accent))" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 5 : 2.5} fill="rgb(var(--accent))">
          <title>{`${fmtDate(curve[i].date)}: ${usd(curve[i].cumulative)}`}</title>
        </circle>
      ))}
    </svg>
  );
}

export default function StatsDashboard({ stats, settings }: { stats: Stats; settings: Settings }) {
  const tiles = [
    { label: "Total Paid Out", value: usd(stats.total), accent: true },
    { label: "Payouts Received", value: String(stats.count) },
    { label: "Funded Accounts", value: String(settings.funded_accounts) },
    { label: "Largest Payout", value: usd(stats.largest) },
    { label: "Avg Payout", value: usd(stats.average) },
    { label: "Prop Firms", value: String(stats.firms.length) },
  ];
  const topFirm = stats.firms[0]?.total ?? 1;

  return (
    <section id="stats" className="section-pad">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          cmd="./stats --live"
          eyebrow="Track Record"
          title="The numbers"
          subtitle="Calculated automatically from every payout logged. No cherry-picked screenshots, just the full history."
        />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {tiles.map((t) => (
            <div key={t.label} className="card card-hover p-5">
              <p className="text-[11px] uppercase tracking-widest text-muted">{t.label}</p>
              <p className={`mt-2 font-display text-2xl font-bold md:text-3xl ${t.accent ? "text-accent" : "text-fg"}`}>{t.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <div className="card p-5 md:p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="font-display text-lg font-semibold">Cumulative Payouts</h3>
              <span className="font-mono text-xs text-muted">
                {stats.curve[0] ? `${fmtDate(stats.curve[0].date)} → now` : ""}
              </span>
            </div>
            <EquityCurve curve={stats.curve} />
          </div>

          <div className="card p-5 md:p-6">
            <h3 className="mb-5 font-display text-lg font-semibold">Payouts by Prop Firm</h3>
            <ul className="space-y-4">
              {stats.firms.map((f) => (
                <li key={f.firm}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-fg">{f.firm}</span>
                    <span className="font-mono text-muted">
                      {usd(f.total)} · {f.count}×
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface2">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent2" style={{ width: `${(f.total / topFirm) * 100}%` }} />
                  </div>
                </li>
              ))}
              {!stats.firms.length && <li className="text-muted">No payouts yet.</li>}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
