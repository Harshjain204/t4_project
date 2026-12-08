import type { Settings } from "@/lib/types";
import { CountUpText } from "./CountUp";
import { Bolt, LightningField } from "./Lightning";

export default function Hero({ settings }: { settings: Settings }) {
  return (
    <section id="top" className="relative">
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

      {/* Headline card overlapping the banner */}
      <div className="relative z-10 mx-auto -mt-6 max-w-7xl px-4 pb-16 md:-mt-16 md:px-6">
        <h1 className="sr-only">{settings.name}</h1>
        <div className="card grid animate-rise gap-8 p-6 md:p-10 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-0">
          <div className="lg:pr-12">
            <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-accent2">
              <Bolt className="h-4 w-4 shrink-0 text-accent" />
              NQ · MNQ Futures · Prop Funded
            </p>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-muted">Total payouts received</p>
            <p className="chrome glint mt-2 font-mono text-6xl font-extrabold leading-none tracking-tight md:text-8xl">
              <CountUpText text={settings.headline_total} />
            </p>
          </div>

          <div className="border-line lg:border-l lg:pl-12">
            <p className="text-lg font-medium text-fg md:text-xl">{settings.tagline}</p>
            {settings.bio && <p className="mt-3 max-w-2xl leading-relaxed text-muted">{settings.bio}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#payouts" className="btn btn-primary">View Payouts</a>
              <a href="#mentorship" className="btn btn-ghost">1-on-1 Mentorship</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
