import type { Payout, Settings, TradeIdea, Video } from "./types";

/**
 * PLACEHOLDER DATA — shown only until Supabase is connected.
 * Everything here is fake and should be replaced from the /admin dashboard.
 */
export const demoSettings: Settings = {
  name: "T4 Mindset",
  tagline: "NQ Futures Day Trader · Funded Across Multiple Prop Firms",
  bio: "Full-time Nasdaq-100 futures day trader. I trade the New York open on NQ / MNQ with a simple, rules-based process and get paid by prop firms. Here I share my payouts, free education, and offer 1-on-1 mentorship for traders serious about getting funded.",
  avatar_url: null,
  headline_total: "$100K+",
  socials: {
    youtube: "https://youtube.com/@yourchannel",
    x: "https://x.com/yourhandle",
    instagram: "https://instagram.com/yourhandle",
    discord: "https://discord.gg/yourinvite",
    telegram: "https://t.me/yourhandle",
    tiktok: "",
    email: "",
  },
};

/**
 * His real payout certificates. Images live in /public/certificates.
 * Shown until Supabase is connected; supabase/seed-payouts.sql loads the same rows into the database.
 */
const C = "/certificates/";
export const demoPayouts: Payout[] = [
  { id: "p-lifetime", firm: "My Funded Futures", amount: 26586.9, payout_date: "2026-12-10", account_size: "All accounts", image_url: C + "mff-lifetime-2026-12-10.webp", verify_url: null, note: "Lifetime payout certificate: all payouts across his My Funded Futures simulated accounts, Feb 11 – Dec 10, 2026.", lifetime: true },
  { id: "p-lucid-1028", firm: "Lucid Trading", amount: 2948, payout_date: "2026-10-28", account_size: "Funded", image_url: C + "lucid-2026-10-28.webp", verify_url: null, note: null },
  { id: "p-lucid-0713", firm: "Lucid Trading", amount: 1891, payout_date: "2026-07-13", account_size: "Funded", image_url: C + "lucid-2026-07-13.webp", verify_url: null, note: null },
  { id: "p-c8wa", firm: "My Funded Futures", amount: 2127.5, payout_date: "2026-04-03", account_size: "Rapid 25K", image_url: C + "mff-rapid25k-2026-04-03-c8wa.webp", verify_url: null, note: "Certificate # C8wa" },
  { id: "p-c8cx", firm: "My Funded Futures", amount: 969, payout_date: "2026-04-02", account_size: "Rapid 25K", image_url: C + "mff-rapid25k-2026-04-02-c8cx.webp", verify_url: null, note: "Certificate # C8CX" },
  { id: "p-chvi", firm: "My Funded Futures", amount: 1967.68, payout_date: "2026-02-11", account_size: "Flex 50K", image_url: C + "mff-flex50k-2026-02-11-chvi.webp", verify_url: null, note: "Certificate # Chvi" },
  ...["CKXI", "CKYF", "CKXV", "CKW4", "CKYL"].map((no) => ({
    id: `p-${no.toLowerCase()}`, firm: "My Funded Futures", amount: 3000, payout_date: "2025-12-23", account_size: "50K",
    image_url: `${C}mff-2025-12-23-${no.toLowerCase()}.webp`, verify_url: null, note: `Certificate # ${no}`,
  })),
  { id: "p-studio-003", firm: "MyFundedStudio", amount: 718, payout_date: null, account_size: "Studio 5K", image_url: C + "mff-studio-003.webp", verify_url: null, note: "Studio #003: paid in 8 trades, 38.6 min from purchase to payout request." },
  { id: "p-studio-001", firm: "MyFundedStudio", amount: 545.2, payout_date: null, account_size: "Studio 10K", image_url: C + "mff-studio-001.webp", verify_url: null, note: "Studio #001: paid in 9 trades, 3.4 hrs from purchase to payout request." },
];

export const demoVideos: Video[] = [
  { id: "v1", title: "How I Trade the NY Open on NQ", description: "My full opening-range process, step by step.", category: "Strategy", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 1 },
  { id: "v2", title: "Passing a Prop Firm Evaluation", description: "Rules, drawdown math and the mindset that gets you funded.", category: "Prop Firms", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 2 },
  { id: "v3", title: "Risk Management for Futures", description: "Position sizing with MNQ vs NQ and protecting your trailing drawdown.", category: "Risk", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 3 },
];

/** The last n weekdays before today, newest first, as ISO dates. */
function tradingDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  while (out.length < n) {
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return out;
}

const ideaDays = tradingDays(8);

export const demoIdeas: TradeIdea[] = [
  { title: "Long the reclaim of the overnight low", instrument: "NQ", direction: "long", timeframe: "5m", entry: 25412.25, stop: 25392.25, target: 25472.25, exit_price: null, status: "open", note: "Price swept the overnight low into the open and reclaimed it. Looking for continuation toward yesterday's high. Invalid on a 5m close back below the sweep." },
  { title: "Short the rejection at the prior day high", instrument: "NQ", direction: "short", timeframe: "1m", entry: 25488.5, stop: 25503.5, target: 25443.5, exit_price: null, status: "win", note: "Second test of the prior day high failed with a clear lower high on the 1m. Target was the 9:30 open price." },
  { title: "Long from the opening range low", instrument: "MNQ", direction: "long", timeframe: "5m", entry: 25350, stop: 25330, target: 25410, exit_price: null, status: "loss", note: "Stopped out. A news spike took out the range low. Respected the stop and didn't re-enter." },
  { title: "Trend continuation after the London pullback", instrument: "NQ", direction: "long", timeframe: "15m", entry: 25210.75, stop: 25185.75, target: 25285.75, exit_price: null, status: "win", note: "Higher highs since London. Bought the first pullback into the 15m fair value gap." },
  { title: "Fade into the gap fill", instrument: "NQ", direction: "short", timeframe: "5m", entry: 25302, stop: 25322, target: 25252, exit_price: 25302, status: "breakeven", note: "Moved the stop to entry after the first push down. Price came back and took me out at breakeven." },
  { title: "Short the failed breakout above 25,150", instrument: "NQ", direction: "short", timeframe: "5m", entry: 25155.25, stop: 25175.25, target: 25095.25, exit_price: 25110.25, status: "win", note: "Breakout had no volume and closed back inside the range. Took profit early ahead of the 2pm news." },
  { title: "Scalp the reclaim of 25,000", instrument: "MNQ", direction: "long", timeframe: "1m", entry: 24988.5, stop: 24978.5, target: 25018.5, exit_price: null, status: "win", note: "Round number reclaim with strong buying. Quick 3R scalp." },
  { title: "Short under VWAP into the afternoon", instrument: "NQ", direction: "short", timeframe: "5m", entry: 25060, stop: 25080, target: 25000, exit_price: null, status: "loss", note: "Afternoon reversal squeezed it through the stop. Lesson: lower conviction after 2pm." },
].map((i, n) => ({ ...i, id: `idea-${n}`, idea_date: ideaDays[n], chart_url: null }) as TradeIdea);
