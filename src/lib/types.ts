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
  funded_accounts: number;
  trading_since: string | null; // ISO date
  socials: Socials;
};

export type Payout = {
  id: string;
  firm: string;
  amount: number;
  payout_date: string; // ISO date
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
  demo: boolean;
};
