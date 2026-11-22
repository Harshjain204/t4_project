import { demoPayouts, demoSettings, demoVideos } from "./demo";
import { getServerClient } from "./supabase";
import type { Payout, Settings, SiteData, Video } from "./types";

export async function getSiteData(): Promise<SiteData> {
  const sb = getServerClient();
  if (!sb) {
    const payouts = [...demoPayouts].sort((a, b) => b.payout_date.localeCompare(a.payout_date));
    return { settings: demoSettings, payouts, videos: demoVideos, demo: true };
  }

  const [s, p, v] = await Promise.all([
    sb.from("settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("payouts").select("*").order("payout_date", { ascending: false }),
    sb.from("videos").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
  ]);

  if (s.error || p.error || v.error) {
    console.error("Supabase fetch error", s.error ?? p.error ?? v.error);
  }

  const settings: Settings = { ...demoSettings, ...(s.data ?? {}), socials: { ...(s.data?.socials ?? {}) } };
  return {
    settings,
    payouts: ((p.data ?? []) as Payout[]).map((x) => ({ ...x, amount: Number(x.amount) })),
    videos: (v.data ?? []) as Video[],
    demo: false,
  };
}
