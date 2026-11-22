import type { Socials as S } from "@/lib/types";
import SectionHeader from "./SectionHeader";

const icons: Record<keyof S, { label: string; cta: string; path: string }> = {
  youtube: { label: "YouTube", cta: "Free trading videos", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" },
  x: { label: "X / Twitter", cta: "Daily market thoughts", path: "M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4 5.5-6.4zm-1.2 17.9h1.9L7.1 4.2H5.1l11.9 16z" },
  instagram: { label: "Instagram", cta: "Trade recaps & lifestyle", path: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" },
  discord: { label: "Discord", cta: "Join the trading community", path: "M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2a13 13 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4-2 1 1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.8-3.6-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z" },
  telegram: { label: "Telegram", cta: "Updates & announcements", path: "M23.9 3.6 20.3 20.8c-.3 1.2-1 1.5-2 .9l-5.5-4-2.6 2.5c-.3.3-.5.5-1.1.5l.4-5.6L19.7 6c.4-.4-.1-.6-.7-.2L6.4 13.6.9 11.9c-1.2-.4-1.2-1.2.3-1.8L22.4 2c1-.4 1.9.2 1.5 1.6z" },
  tiktok: { label: "TikTok", cta: "Quick trading clips", path: "M19.6 6.7a4.8 4.8 0 0 1-3.8-4.3V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.8V9.4a6.3 6.3 0 1 0 5.4 6.3v-7a8.2 8.2 0 0 0 4.8 1.5V6.8l-1-.1z" },
  email: { label: "Email", cta: "Business inquiries", path: "M2 4h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm10 8.4L2 6.5V18h20V6.5l-10 5.9z" },
};

export default function Socials({ socials }: { socials: S }) {
  const entries = (Object.keys(icons) as (keyof S)[]).filter((k) => socials[k]?.trim());
  if (!entries.length) return null;

  return (
    <section id="socials" className="section-pad">
      <div className="mx-auto max-w-7xl">
        <SectionHeader cmd="connect --all" eyebrow="Follow Along" title="Find me everywhere" subtitle="Live trade recaps, market prep and community, wherever you hang out." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((k) => {
            const raw = socials[k]!.trim();
            const href = k === "email" && !raw.startsWith("mailto:") ? `mailto:${raw}` : raw;
            return (
              <a key={k} href={href} target="_blank" rel="noopener noreferrer" className="card card-hover group flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-theme border border-accent/30 bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-bg">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={icons[k].path} /></svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{icons[k].label}</span>
                  <span className="block truncate text-sm text-muted">{icons[k].cta}</span>
                </span>
                <span className="text-muted transition group-hover:translate-x-1 group-hover:text-accent">→</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
