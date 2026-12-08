"use client";

import { useEffect, useState } from "react";
import type { IdeaStatus, TradeIdea } from "@/lib/types";
import { ideaMetrics, price, signed } from "@/lib/ideas";
import { fmtDate } from "@/lib/stats";
import PositionChart from "./PositionChart";
import SectionHeader from "./SectionHeader";

const STATUS: Record<IdeaStatus, { label: string; cls: string }> = {
  open: { label: "Open", cls: "border-accent2/50 bg-accent2/10 text-accent2" },
  win: { label: "Win", cls: "border-up/50 bg-up/15 text-up" },
  loss: { label: "Loss", cls: "border-down/50 bg-down/15 text-down" },
  breakeven: { label: "Breakeven", cls: "border-line bg-surface2 text-muted" },
};

export function IdeaCard({ idea, onEnlarge }: { idea: TradeIdea; onEnlarge: (i: TradeIdea) => void }) {
  const m = ideaMetrics(idea);
  const [more, setMore] = useState(false);
  const long = idea.direction === "long";
  const st = STATUS[idea.status];

  return (
    <article className="card card-hover flex flex-col overflow-hidden" data-idea={idea.id}>
      <header className="flex items-center justify-between gap-3 border-b border-line/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className={`rounded-theme px-2 py-0.5 font-bold ${long ? "bg-up/15 text-up" : "bg-down/15 text-down"}`}>
            {long ? "▲ Long" : "▼ Short"}
          </span>
          <span className="truncate text-muted">
            {idea.instrument}
            {idea.timeframe ? ` · ${idea.timeframe}` : ""} · {fmtDate(idea.idea_date)}
          </span>
        </div>
        <span className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${st.cls}`}>
          {idea.status === "open" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent2" />}
          {st.label}
        </span>
      </header>

      <button
        onClick={() => onEnlarge(idea)}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-bg/60"
        aria-label={`Enlarge chart for ${idea.title}`}
      >
        {idea.chart_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={idea.chart_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <PositionChart idea={idea} />
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-mono text-base font-semibold leading-snug">{idea.title}</h3>

        <dl className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-theme border border-line bg-line font-mono">
          {[
            { k: "Entry", v: price(idea.entry), c: "text-fg" },
            { k: "Stop", v: price(idea.stop), c: "text-down" },
            { k: "Target", v: price(idea.target), c: "text-up" },
          ].map((x) => (
            <div key={x.k} className="bg-surface px-2.5 py-2">
              <dt className="text-[10px] uppercase tracking-widest text-muted">{x.k}</dt>
              <dd className={`mt-0.5 text-sm font-semibold tabular-nums ${x.c}`}>{x.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-muted">
            Risk <span className="text-fg">{m.risk.toFixed(2)} pts</span>
            {m.rr !== null && (
              <>
                {" "}· R:R <span className="text-fg">1:{m.rr.toFixed(1)}</span>
              </>
            )}
          </span>
          {m.points !== null && m.r !== null && (
            <span className={`font-semibold ${m.points > 0 ? "text-up" : m.points < 0 ? "text-down" : "text-muted"}`}>
              {signed(m.points, 2)} pts · {signed(m.r)}R
            </span>
          )}
        </div>

        {idea.note && (
          <div className="mt-3 border-t border-line/70 pt-3 text-sm leading-relaxed text-muted">
            <p className={more ? "" : "line-clamp-2"}>{idea.note}</p>
            {idea.note.length > 110 && (
              <button onClick={() => setMore(!more)} className="mt-1 font-mono text-xs text-accent2 hover:underline">
                {more ? "Show less" : "Read more"}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function ChartModal({ idea, onClose }: { idea: TradeIdea; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={idea.title}>
      <div className="card max-h-[92vh] w-full max-w-4xl overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-line p-4">
          <p className="min-w-0 truncate font-mono font-semibold">{idea.title}</p>
          <button onClick={onClose} className="rounded-theme border border-line px-3 py-1 font-mono text-sm hover:border-accent" aria-label="Close">✕</button>
        </div>
        {idea.chart_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={idea.chart_url} alt={`Chart for ${idea.title}`} className="w-full" />
        ) : (
          <div className="aspect-[16/9] w-full bg-bg/60">
            <PositionChart idea={idea} />
          </div>
        )}
        {idea.note && <p className="p-4 text-sm leading-relaxed text-muted">{idea.note}</p>}
      </div>
    </div>
  );
}

const DISCLAIMER = "Ideas are shared for education only. They are not financial advice or a signal service. Trade at your own risk.";

type Filter = "all" | "open" | "closed";

/**
 * Grid of trade ideas.
 * - `limit` + `step`: show that many, with a "Show more" button
 * - `viewAllHref`: show `limit` and a link to the full page instead
 * - `filters`: All / Open / Closed buttons (used on the full page)
 */
export function IdeasGrid({ ideas, limit, step = 6, viewAllHref, filters = false }: { ideas: TradeIdea[]; limit?: number; step?: number; viewAllHref?: string; filters?: boolean }) {
  const [shown, setShown] = useState(limit ?? ideas.length);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<TradeIdea | null>(null);

  const list = ideas.filter((i) => filter === "all" || (filter === "open" ? i.status === "open" : i.status !== "open"));
  const counts = { all: ideas.length, open: ideas.filter((i) => i.status === "open").length, closed: ideas.filter((i) => i.status !== "open").length };

  if (!ideas.length) return <p className="text-muted">No trade ideas posted yet. Check back before the next New York open.</p>;

  return (
    <>
      {filters && (
        <div className="mb-8 flex flex-wrap gap-2" data-idea-filters>
          {(["all", "open", "closed"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              data-filter={f}
              className={`rounded-theme border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition ${
                filter === f ? "border-accent bg-accent/15 text-accent2" : "border-line text-muted hover:text-fg"
              }`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, shown).map((i) => (
          <IdeaCard key={i.id} idea={i} onEnlarge={setOpen} />
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {viewAllHref ? (
          <a href={viewAllHref} className="btn btn-ghost" data-view-all>
            View all trade ideas →
          </a>
        ) : (
          list.length > shown && (
            <button onClick={() => setShown(shown + step)} className="btn btn-ghost" data-show-more>
              Show more ({list.length - shown})
            </button>
          )
        )}
      </div>
      <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-muted/80">{DISCLAIMER}</p>

      {open && <ChartModal idea={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Homepage section. */
export default function TradeIdeas({ ideas, limit, viewAllHref }: { ideas: TradeIdea[]; limit: number; viewAllHref?: string }) {
  return (
    <section id="ideas" className="section-pad">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Trade Ideas"
          title="Trade ideas"
          subtitle="My NQ setups with entry, stop and target, marked as a win or a loss once they play out."
        />
        <IdeasGrid ideas={ideas} limit={limit} viewAllHref={viewAllHref} />
      </div>
    </section>
  );
}
