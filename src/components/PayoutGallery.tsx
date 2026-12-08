"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Payout } from "@/lib/types";
import { computeStats, fmtDate, usd } from "@/lib/stats";
import CountUp from "./CountUp";
import SectionHeader from "./SectionHeader";

const SECONDS_PER_CARD = 5;

function Certificate({ p, onOpen, hidden }: { p: Payout; onOpen: () => void; hidden?: boolean }) {
  return (
    <article className="card card-hover group w-[260px] shrink-0 overflow-hidden md:w-[300px]" aria-hidden={hidden}>
      <button
        onClick={onOpen}
        tabIndex={hidden ? -1 : 0}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-surface2"
        aria-label={`Enlarge ${p.firm} payout certificate for ${usd(p.amount)}`}
      >
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 border-b border-dashed border-line">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">Certificate</span>
            <span className="chrome font-mono text-3xl font-bold">{usd(p.amount)}</span>
            <span className="text-sm text-muted">{p.firm}</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-theme bg-bg/85 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-up backdrop-blur">● Paid</span>
      </button>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{p.firm}</p>
          <p className="font-mono text-[11px] text-muted">
            {fmtDate(p.payout_date)}
            {p.account_size ? ` · ${p.account_size}` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-bold text-up">{usd(p.amount)}</p>
          {p.verify_url && (
            <a href={p.verify_url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : 0} className="font-mono text-[11px] text-accent2 hover:underline">
              Verify ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function PayoutGallery({ payouts }: { payouts: Payout[] }) {
  const stats = useMemo(() => computeStats(payouts), [payouts]);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  // Repeat short lists so the moving row always fills the screen, then double it for a seamless loop.
  const loop = useMemo(() => {
    if (!payouts.length) return [];
    let base = [...payouts];
    while (base.length < 8) base = base.concat(payouts);
    return base;
  }, [payouts]);

  const close = useCallback(() => setOpenIdx(null), []);
  const step = useCallback((d: number) => setOpenIdx((i) => (i === null ? i : (i + d + payouts.length) % payouts.length)), [payouts.length]);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIdx, close, step]);

  const open = openIdx === null ? null : payouts[openIdx];

  return (
    <section id="payouts" className="section-pad overflow-hidden !pb-12 md:!pb-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8">
          <SectionHeader
            className=""
            eyebrow="Proof of Payouts"
            title="Payout certificates"
            subtitle="Real withdrawals from prop firms. Tap any certificate to enlarge it."
          />
          <div className="card w-full p-5 sm:w-auto sm:min-w-[300px] md:p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">Total paid out</p>
            <p className="chrome mt-1 font-mono text-4xl font-extrabold md:text-5xl">
              <CountUp value={stats.total} prefix="$" />
            </p>
            <p className="mt-2 font-mono text-xs text-muted">
              <span className="text-fg">{stats.count}</span> payouts · <span className="text-fg">{stats.firmCount}</span> prop firms
            </p>
          </div>
        </div>
      </div>

      {loop.length ? (
        <div className="marquee py-3" style={{ ["--marquee-duration" as string]: `${loop.length * SECONDS_PER_CARD}s` }}>
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 gap-5 pr-5">
                {loop.map((p, i) => (
                  <Certificate key={`${copy}-${p.id}-${i}`} p={p} hidden={copy === 1 || i >= payouts.length} onOpen={() => setOpenIdx(i % payouts.length)} />
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mx-auto max-w-7xl px-4 text-muted md:px-6">No payouts to show yet.</p>
      )}

      {open && openIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={close} role="dialog" aria-modal="true" aria-label="Payout certificate">
          <div className="card max-h-[92vh] w-full max-w-4xl overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-line p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {open.firm} · <span className="font-mono text-up">{usd(open.amount)}</span>
                </p>
                <p className="font-mono text-xs text-muted">
                  {fmtDate(open.payout_date)}
                  {open.account_size ? ` · ${open.account_size}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono text-sm">
                <button onClick={() => step(-1)} className="rounded-theme border border-line px-3 py-1 hover:border-accent" aria-label="Previous certificate">←</button>
                <span className="w-14 text-center text-xs text-muted">{openIdx + 1} / {payouts.length}</span>
                <button onClick={() => step(1)} className="rounded-theme border border-line px-3 py-1 hover:border-accent" aria-label="Next certificate">→</button>
                <button onClick={close} className="ml-1 rounded-theme border border-line px-3 py-1 hover:border-accent" aria-label="Close">✕</button>
              </div>
            </div>
            {open.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={open.image_url} alt={`${open.firm} payout certificate`} className="w-full" />
            ) : (
              <p className="p-10 text-center text-muted">No certificate image uploaded for this payout.</p>
            )}
            {(open.note || open.verify_url) && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                {open.note && <p className="text-sm text-muted">{open.note}</p>}
                {open.verify_url && (
                  <a href={open.verify_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost py-2">
                    Verify on firm site ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
