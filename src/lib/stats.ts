import type { Payout } from "./types";

export type Stats = {
  total: number;
  count: number;
  largest: number;
  average: number;
  firms: { firm: string; total: number; count: number }[];
  curve: { date: string; cumulative: number }[];
  last30: number;
};

export function computeStats(payouts: Payout[]): Stats {
  const sorted = [...payouts].sort((a, b) => a.payout_date.localeCompare(b.payout_date));
  const total = sorted.reduce((s, p) => s + p.amount, 0);
  const count = sorted.length;
  const largest = sorted.reduce((m, p) => Math.max(m, p.amount), 0);

  const byFirm = new Map<string, { total: number; count: number }>();
  for (const p of sorted) {
    const f = byFirm.get(p.firm) ?? { total: 0, count: 0 };
    f.total += p.amount;
    f.count += 1;
    byFirm.set(p.firm, f);
  }

  let run = 0;
  const curve = sorted.map((p) => ({ date: p.payout_date, cumulative: (run += p.amount) }));

  const cutoff = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const last30 = sorted.filter((p) => p.payout_date >= cutoff).reduce((s, p) => s + p.amount, 0);

  return {
    total,
    count,
    largest,
    average: count ? total / count : 0,
    firms: [...byFirm.entries()].map(([firm, v]) => ({ firm, ...v })).sort((a, b) => b.total - a.total),
    curve,
    last30,
  };
}

export const usd = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits });

export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function youtubeId(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}
