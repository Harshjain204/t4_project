import { demoIdeas, demoPayouts, demoSettings, demoVideos } from "./demo";
import { getServerClient } from "./supabase";
import type { Payout, Settings, SiteData, TradeIdea, Video } from "./types";

/** Supabase returns numeric columns as strings; convert them. */
function toIdea(x: Record<string, unknown>): TradeIdea {
  const n = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));
  return { ...(x as TradeIdea), entry: Number(x.entry), stop: Number(x.stop), target: Number(x.target), exit_price: n(x.exit_price) };
}

/** Lifetime certificates first, then newest first; certificates without a date go last. */
function sortPayouts(list: Payout[]): Payout[] {
  return [...list].sort((a, b) => Number(!!b.lifetime) - Number(!!a.lifetime) || (b.payout_date ?? "").localeCompare(a.payout_date ?? ""));
}

export async function getSiteData(): Promise<SiteData> {
  const sb = getServerClient();
  if (!sb) {
    return { settings: demoSettings, payouts: sortPayouts(demoPayouts), videos: demoVideos, ideas: demoIdeas, demo: true };
  }

  const [s, p, v, t] = await Promise.all([
    sb.from("settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("payouts").select("*").order("payout_date", { ascending: false }),
    sb.from("videos").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    sb.from("trade_ideas").select("*").order("idea_date", { ascending: false }).order("created_at", { ascending: false }),
  ]);

  for (const r of [s, p, v, t]) if (r.error) console.error("Supabase fetch error", r.error);

  const settings: Settings = { ...demoSettings, ...(s.data ?? {}), socials: { ...(s.data?.socials ?? {}) } };
  return {
    settings,
    payouts: sortPayouts(((p.data ?? []) as Payout[]).map((x) => ({ ...x, amount: Number(x.amount) }))),
    videos: (v.data ?? []) as Video[],
    ideas: (t.data ?? []).map(toIdea),
    demo: false,
  };
}
