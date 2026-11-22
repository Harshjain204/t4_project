"use client";

import { useMemo, useState } from "react";
import type { Video } from "@/lib/types";
import { youtubeId } from "@/lib/stats";
import SectionHeader from "./SectionHeader";

function VideoCard({ v }: { v: Video }) {
  const [play, setPlay] = useState(false);
  const yt = youtubeId(v.youtube_url);

  return (
    <article className="card card-hover overflow-hidden">
      <div className="relative aspect-video bg-surface2">
        {yt ? (
          play ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`}
              title={v.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button onClick={() => setPlay(true)} className="group absolute inset-0" aria-label={`Play ${v.title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-bg shadow-glow transition group-hover:scale-110">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
            </button>
          )
        ) : v.video_url ? (
          <video src={v.video_url} controls preload="metadata" playsInline className="absolute inset-0 h-full w-full bg-black object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">No video source</div>
        )}
      </div>
      <div className="p-5">
        {v.category && <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-accent">{v.category}</p>}
        <h3 className="font-display text-lg font-semibold leading-snug">{v.title}</h3>
        {v.description && <p className="mt-2 line-clamp-3 text-sm text-muted">{v.description}</p>}
      </div>
    </article>
  );
}

export default function VideoSection({ videos, youtube }: { videos: Video[]; youtube?: string }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(videos.map((v) => v.category).filter(Boolean) as string[]))], [videos]);
  const [cat, setCat] = useState("All");
  const list = videos.filter((v) => cat === "All" || v.category === cat);

  return (
    <section id="videos" className="section-pad">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          cmd="play ./education --free"
          eyebrow="Free Education"
          title="Learn to trade NQ, free"
          subtitle="Strategy breakdowns, prop firm tips and risk management, everything I wish I knew when I started."
        />
        {cats.length > 2 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-theme border px-3 py-1.5 text-sm transition ${cat === c ? "border-accent bg-accent/15 text-accent" : "border-line text-muted hover:text-fg"}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => <VideoCard key={v.id} v={v} />)}
        </div>
        {!list.length && <p className="text-muted">Videos coming soon.</p>}
        {youtube && (
          <div className="mt-10 text-center">
            <a href={youtube} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">More on YouTube ↗</a>
          </div>
        )}
      </div>
    </section>
  );
}
