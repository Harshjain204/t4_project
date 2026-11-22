import type { Settings } from "@/lib/types";
import type { Stats } from "@/lib/stats";
import { usd } from "@/lib/stats";
import CandleArt from "./CandleArt";
import CountUp from "./CountUp";
import SessionClock from "./SessionClock";

export default function Hero({ settings, stats }: { settings: Settings; stats: Stats }) {
  return (
    <section id="top" className="relative overflow-hidden px-4 pb-20 pt-16 md:px-6 md:pt-24">
      <CandleArt className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] w-full opacity-60 [mask-image:linear-gradient(to_bottom,transparent,black_45%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="animate-rise">
          <div className="mb-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-theme border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            NQ · MNQ Futures · Prop Funded
            {settings.trading_since && <span className="text-muted">· since {settings.trading_since.slice(0, 4)}</span>}
          </div>

          <h1 className="break-words font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">
            <span className="t-only">
              <span className="text-muted">&gt; </span>
              {settings.name}
            </span>
            <span className="l-only">{settings.name}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-fg/90 md:text-xl">{settings.tagline}</p>
          {settings.bio && <p className="mt-4 max-w-xl text-muted">{settings.bio}</p>}

          <div className="mt-10">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">Total payouts received</p>
            <p className="text-gradient text-glow mt-2 font-display text-6xl font-extrabold md:text-8xl">
              <CountUp value={stats.total} prefix="$" />
            </p>
            <p className="mt-2 font-mono text-sm text-muted">
              across <span className="text-fg">{stats.count}</span> payouts from <span className="text-fg">{stats.firms.length}</span> prop firms · largest{" "}
              <span className="text-up">{usd(stats.largest)}</span>
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#payouts" className="btn btn-primary">View Payouts</a>
            <a href="#mentorship" className="btn btn-ghost">Apply for 1-on-1 Mentorship</a>
          </div>
        </div>

        <div className="space-y-4 animate-rise [animation-delay:150ms]">
          <SessionClock />
          <div className="card grid grid-cols-2 divide-x divide-line font-mono">
            <div className="p-5">
              <p className="text-xs uppercase tracking-widest text-muted">Funded accts</p>
              <p className="mt-1 text-2xl font-bold text-fg">{settings.funded_accounts}</p>
            </div>
            <div className="p-5">
              <p className="text-xs uppercase tracking-widest text-muted">Last 30 days</p>
              <p className="mt-1 text-2xl font-bold text-up">{usd(stats.last30)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
