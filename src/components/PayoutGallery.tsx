"use client";

import { useEffect, useMemo, useState } from "react";
import type { Payout } from "@/lib/types";
import { fmtDate, usd } from "@/lib/stats";
import SectionHeader from "./SectionHeader";

export default function PayoutGallery({ payouts }: { payouts: Payout[] }) {
  const firms = useMemo(() => ["All", ...Array.from(new Set(payouts.map((p) => p.firm)))], [payouts]);
  const [firm, setFirm] = useState("All");
  const [sort, setSort] = useState<"recent" | "largest">("recent");
  const [open, setOpen] = useState<Payout | null>(null);
  const [limit, setLimit] = useState(9);

  const list = useMemo(() => {
    const l = payouts.filter((p) => firm === "All" || p.firm === firm);
    return sort === "largest" ? [...l].sort((a, b) => b.amount - a.amount) : l;
  }, [payouts, firm, sort]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="payouts" className="section-pad">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          cmd="ls ./payouts --verified"
          eyebrow="Proof of Payouts"
          title="Payout certificates"
          subtitle="Real withdrawals from prop firms. Click any certificate to enlarge, and use Verify to check it on the firm's own site where available."
        />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {firms.map((f) => (
              <button
                key={f}
                onClick={() => { setFirm(f); setLimit(9); }}
                className={`rounded-theme border px-3 py-1.5 text-sm transition ${
                  firm === f ? "border-accent bg-accent/15 text-accent" : "border-line text-muted hover:border-accent/50 hover:text-fg"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as "recent" | "largest")} className="input w-auto py-1.5 text-sm" aria-label="Sort payouts">
            <option value="recent">Most recent</option>
            <option value="largest">Largest first</option>
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.slice(0, limit).map((p) => (
            <article key={p.id} className="card card-hover group overflow-hidden">
              <button onClick={() => setOpen(p)} className="relative block aspect-[4/3] w-full overflow-hidden bg-surface2" aria-label={`Enlarge ${p.firm} payout certificate`}>
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt={`${p.firm} payout certificate for ${usd(p.amount)}`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 border-b border-dashed border-line">
                    <span className="font-mono text-xs uppercase tracking-widest text-muted">Certificate</span>
                    <span className="font-display text-4xl font-bold text-accent">{usd(p.amount)}</span>
                    <span className="text-sm text-muted">{p.firm}</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-theme bg-bg/85 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-up backdrop-blur">● Paid</span>
              </button>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.firm}</p>
                  <p className="font-mono text-xs text-muted">
                    {fmtDate(p.payout_date)}
                    {p.account_size ? ` · ${p.account_size} acct` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl font-bold text-up">{usd(p.amount)}</p>
                  {p.verify_url && (
                    <a href={p.verify_url} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-accent2 underline-offset-2 hover:underline">
                      Verify ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {list.length > limit && (
          <div className="mt-10 text-center">
            <button onClick={() => setLimit(limit + 9)} className="btn btn-ghost">Load more ({list.length - limit})</button>
          </div>
        )}
        {!list.length && <p className="text-muted">No payouts to show yet.</p>}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          <div className="card max-h-[92vh] w-full max-w-4xl overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line p-4">
              <div>
                <p className="font-semibold">{open.firm} · <span className="text-up">{usd(open.amount)}</span></p>
                <p className="font-mono text-xs text-muted">{fmtDate(open.payout_date)}{open.account_size ? ` · ${open.account_size}` : ""}</p>
              </div>
              <button onClick={() => setOpen(null)} className="rounded-theme border border-line px-3 py-1 text-sm hover:border-accent" aria-label="Close">✕</button>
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
                {open.verify_url && <a href={open.verify_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost py-2">Verify on firm site ↗</a>}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
