"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Settings, Socials } from "@/lib/types";

const SOCIALS: { key: keyof Socials; label: string; placeholder: string }[] = [
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@…" },
  { key: "x", label: "X / Twitter", placeholder: "https://x.com/…" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…" },
  { key: "discord", label: "Discord invite", placeholder: "https://discord.gg/…" },
  { key: "telegram", label: "Telegram", placeholder: "https://t.me/…" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@…" },
  { key: "email", label: "Public email", placeholder: "you@example.com" },
];

export default function SettingsManager({ sb }: { sb: SupabaseClient }) {
  const [s, setS] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    sb.from("settings").select("*").eq("id", 1).single().then(({ data, error }) => {
      if (error) setMsg(error.message);
      if (data) setS({ ...data, socials: data.socials ?? {} } as Settings);
    });
  }, [sb]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!s) return;
    setBusy(true);
    setMsg("");
    const socials = Object.fromEntries(Object.entries(s.socials).filter(([, v]) => v && String(v).trim()).map(([k, v]) => [k, String(v).trim()]));
    const { error } = await sb
      .from("settings")
      .update({ name: s.name, tagline: s.tagline, bio: s.bio, funded_accounts: s.funded_accounts, trading_since: s.trading_since || null, socials, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setMsg(error ? error.message : "Saved ✓ (live within ~30s)");
    setBusy(false);
  }

  if (!s) return <p className="text-muted">{msg || "Loading…"}</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Profile and socials</h2>
      <div className="card grid gap-4 p-6 md:grid-cols-2">
        <div>
          <label className="label">Display name / brand *</label>
          <input required value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} className="input" />
        </div>
        <div>
          <label className="label">Funded accounts (current)</label>
          <input type="number" min={0} value={s.funded_accounts} onChange={(e) => setS({ ...s, funded_accounts: Number(e.target.value) })} className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Tagline</label>
          <input value={s.tagline} onChange={(e) => setS({ ...s, tagline: e.target.value })} className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Bio</label>
          <textarea rows={4} value={s.bio} onChange={(e) => setS({ ...s, bio: e.target.value })} className="input" />
        </div>
        <div>
          <label className="label">Trading since</label>
          <input type="date" value={s.trading_since ?? ""} onChange={(e) => setS({ ...s, trading_since: e.target.value })} className="input" />
        </div>
      </div>

      <div className="card grid gap-4 p-6 md:grid-cols-2">
        <p className="text-sm text-muted md:col-span-2">Leave a field empty to hide that platform on the site.</p>
        {SOCIALS.map((f) => (
          <div key={f.key}>
            <label className="label">{f.label}</label>
            <input
              type={f.key === "email" ? "email" : "url"}
              placeholder={f.placeholder}
              value={s.socials[f.key] ?? ""}
              onChange={(e) => setS({ ...s, socials: { ...s.socials, [f.key]: e.target.value } })}
              className="input"
            />
          </div>
        ))}
      </div>

      {msg && <p className="text-sm text-accent">{msg}</p>}
      <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
