export type Socials = {
  youtube?: string;
  x?: string;
  instagram?: string;
  discord?: string;
  telegram?: string;
  tiktok?: string;
  email?: string;
};

export type Settings = {
  name: string;
  tagline: string;
  bio: string;
  avatar_url: string | null;
  headline_total: string; // hero headline, e.g. "$100K+"
  socials: Socials;
};

export type Payout = {
  id: string;
  firm: string;
  amount: number;
  payout_date: string | null; // ISO date; null when the certificate shows none
  lifetime?: boolean; // a cumulative "lifetime" certificate: shown in the gallery, left out of the ticker
  account_size: string | null;
  image_url: string | null;
  verify_url: string | null;
  note: string | null;
  created_at?: string;
};

export type Video = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  youtube_url: string | null;
  video_url: string | null;
  sort_order: number;
  created_at?: string;
};

export type RequestStatus = "new" | "contacted" | "accepted" | "declined";

export type MentorshipRequest = {
  id: string;
  name: string;
  email: string;
  contact: string | null;
  experience: string;
  funded_status: string | null;
  goals: string;
  status: RequestStatus;
  admin_notes: string | null;
  created_at: string;
};

export type SiteData = {
  settings: Settings;
  payouts: Payout[];
  videos: Video[];
  ideas: TradeIdea[];
  demo: boolean;
};

export type IdeaStatus = "open" | "win" | "loss" | "breakeven";

export type TradeIdea = {
  id: string;
  idea_date: string; // ISO date
  instrument: string; // NQ, MNQ…
  direction: "long" | "short";
  timeframe: string | null; // e.g. "5m"
  title: string;
  entry: number;
  stop: number;
  target: number;
  exit_price: number | null; // actual exit, if different from target/stop
  status: IdeaStatus;
  chart_url: string | null;
  note: string | null;
  created_at?: string;
};
