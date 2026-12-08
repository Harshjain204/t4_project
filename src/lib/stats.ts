import type { Payout } from "./types";

export type Stats = {
  total: number;
  count: number;
  firmCount: number;
};

export function computeStats(payouts: Payout[]): Stats {
  return {
    total: payouts.reduce((s, p) => s + p.amount, 0),
    count: payouts.length,
    firmCount: new Set(payouts.map((p) => p.firm)).size,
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
