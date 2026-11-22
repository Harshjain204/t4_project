import type { Payout, Settings, Video } from "./types";

/**
 * PLACEHOLDER DATA — shown only until Supabase is connected.
 * Everything here is fake and should be replaced from the /admin dashboard.
 */
export const demoSettings: Settings = {
  name: "TRADER NAME",
  tagline: "NQ Futures Day Trader · Funded Across Multiple Prop Firms",
  bio: "Full-time Nasdaq-100 futures day trader. I trade the New York open on NQ / MNQ with a simple, rules-based process and get paid by prop firms. Here I share my payouts, free education, and offer 1-on-1 mentorship for traders serious about getting funded.",
  avatar_url: null,
  funded_accounts: 12,
  trading_since: "2021-03-01",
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

const firms = ["Topstep", "Apex Trader Funding", "Tradeify", "Take Profit Trader", "My Funded Futures"];
const amounts = [1850, 2400, 3120, 1500, 4200, 2750, 5100, 3600, 2200, 6400, 3900, 4800];

export const demoPayouts: Payout[] = amounts.map((amount, i) => {
  // Spread over the last ~12 months so stats look realistic in demo mode.
  const d = new Date(Date.now() - (amounts.length - 1 - i) * 30 * 864e5 - 3 * 864e5);
  return {
    id: `demo-${i}`,
    firm: firms[i % firms.length],
    amount,
    payout_date: d.toISOString().slice(0, 10),
    account_size: ["50K", "100K", "150K"][i % 3],
    image_url: null,
    verify_url: null,
    note: null,
  };
});

export const demoVideos: Video[] = [
  { id: "v1", title: "How I Trade the NY Open on NQ", description: "My full opening-range process, step by step.", category: "Strategy", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 1 },
  { id: "v2", title: "Passing a Prop Firm Evaluation", description: "Rules, drawdown math and the mindset that gets you funded.", category: "Prop Firms", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 2 },
  { id: "v3", title: "Risk Management for Futures", description: "Position sizing with MNQ vs NQ and protecting your trailing drawdown.", category: "Risk", youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", video_url: null, sort_order: 3 },
];
