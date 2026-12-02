import type { Settings } from "@/lib/types";
import type { Stats } from "@/lib/stats";
import { usd } from "@/lib/stats";
import CandleArt from "./CandleArt";
import CountUp from "./CountUp";
import { Bolt, LightningField } from "./Lightning";
import SessionClock from "./SessionClock";

function TerminalHero({ settings, stats }: { settings: Settings; stats: Stats }) {
  return (
    <div className="t-only relative overflow-hidden px-4 pb-20 pt-16 md:px-6 md:pt-24">
      <CandleArt className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] w-full opacity-60 [mask-image:linear-gradient(to_bottom,transparent,black_45%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="animate-rise">
          <div className="mb-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-theme border border-accent/40 bg-accent/10 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-accent2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent2" />
            NQ · MNQ Futures · Prop Funded
            {settings.trading_since && <span className="text-muted">· since {settings.trading_since.slice(0, 4)}</span>}
          </div>

          <h1 className="break-words font-display text-5xl font-extrabold uppercase leading-[1.02] tracking-tight md:text-7xl">
            <span className="text-muted">&gt; </span>
            {settings.name}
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

        <div className="animate-rise space-y-4 [animation-delay:150ms]">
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
    </div>
  );
}

function MindsetHero({ settings, stats }: { settings: Settings; stats: Stats }) {
  const mini = [
    { label: "Payouts", value: String(stats.count) },
    { label: "Funded accts", value: String(settings.funded_accounts) },
    { label: "Last 30 days", value: usd(stats.last30) },
  ];
  return (
    <div className="m-only relative">
      {/* Brand banner */}
      <div className="relative overflow-hidden">
        <picture>
          <source media="(min-width: 768px)" srcSet="/brand/banner-wide.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/banner-16x9.webp"
            alt={`${settings.name} banner`}
            width={2000}
            height={667}
            fetchPriority="high"
            className="block h-auto w-full"
          />
        </picture>
        <LightningField className="pointer-events-none absolute inset-0 h-full w-full mix-blend-screen" count={5} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
      </div>

      {/* Stat console overlapping the banner */}
      <div className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 pb-20 md:-mt-16 md:px-6">
        <h1 className="sr-only">{settings.name}</h1>
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="card animate-rise p-6 md:p-10">
            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-accent2">
              <Bolt className="h-4 w-4 text-accent" />
              NQ · MNQ Futures · Prop Funded
              {settings.trading_since && <span className="text-muted">· since {settings.trading_since.slice(0, 4)}</span>}
            </p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-muted">Total payouts received</p>
            <p className="brand-type chrome mt-1 pr-2 text-6xl leading-none md:text-8xl">
              <CountUp value={stats.total} prefix="$" />
            </p>
            <p className="mt-6 max-w-2xl text-lg font-medium text-fg md:text-xl">{settings.tagline}</p>
            {settings.bio && <p className="mt-3 max-w-2xl text-muted">{settings.bio}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#payouts" className="btn btn-primary">View Payouts</a>
              <a href="#mentorship" className="btn btn-ghost">1-on-1 Mentorship</a>
            </div>
          </div>

          <div className="animate-rise space-y-4 [animation-delay:150ms]">
            <SessionClock />
            <div className="card grid grid-cols-3 divide-x divide-line">
              {mini.map((m) => (
                <div key={m.label} className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">{m.label}</p>
                  <p className="brand-type mt-1 text-xl text-fg md:text-2xl">{m.value}</p>
                </div>
              ))}
            </div>
            <div className="card flex items-center justify-between gap-3 p-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">Largest payout</span>
              <span className="brand-type text-2xl text-up">{usd(stats.largest)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ settings, stats }: { settings: Settings; stats: Stats }) {
  return (
    <section id="top">
      <TerminalHero settings={settings} stats={stats} />
      <MindsetHero settings={settings} stats={stats} />
    </section>
  );
}
