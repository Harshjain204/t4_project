"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Video } from "@/lib/types";
import { youtubeId } from "@/lib/stats";
import { deleteMedia, uploadMedia } from "@/lib/upload";

type Draft = { id?: string; title: string; description: string; category: string; youtube_url: string; video_url: string | null; sort_order: string; source: "youtube" | "upload" };
const empty = (): Draft => ({ title: "", description: "", category: "", youtube_url: "", video_url: null, sort_order: "0", source: "youtube" });
const MAX_MB = 50; // Supabase free tier per-file upload limit

export default function VideosManager({ sb }: { sb: SupabaseClient }) {
  const [rows, setRows] = useState<Video[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await sb.from("videos").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    setRows((data ?? []) as Video[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setMsg("");
    if (draft.source === "youtube" && !youtubeId(draft.youtube_url)) return setMsg("That doesn't look like a valid YouTube link.");
    if (draft.source === "upload" && !file && !draft.video_url) return setMsg("Choose a video file to upload.");
    if (file && file.size > MAX_MB * 1024 * 1024) return setMsg(`File is larger than ${MAX_MB}MB. Upload it to YouTube instead (unlisted works).`);

    setBusy(true);
    try {
      let video_url = draft.source === "upload" ? draft.video_url : null;
      if (draft.source === "upload" && file) {
        const newUrl = await uploadMedia(sb, file, "videos");
        if (draft.video_url) await deleteMedia(sb, draft.video_url);
        video_url = newUrl;
      }
      const row = {
        title: draft.title.trim(),
        description: draft.description.trim() || null,
        category: draft.category.trim() || null,
        youtube_url: draft.source === "youtube" ? draft.youtube_url.trim() : null,
        video_url,
        sort_order: Number(draft.sort_order) || 0,
      };
      const { error } = draft.id ? await sb.from("videos").update(row).eq("id", draft.id) : await sb.from("videos").insert(row);
      if (error) throw error;
      // If switched from upload to YouTube, clean up the old file.
      if (draft.id && draft.source === "youtube" && draft.video_url) await deleteMedia(sb, draft.video_url);
      setDraft(null);
      setFile(null);
      setMsg("Saved ✓");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(v: Video) {
    if (!confirm(`Delete "${v.title}"?`)) return;
    const { error } = await sb.from("videos").delete().eq("id", v.id);
    if (error) return setMsg(error.message);
    await deleteMedia(sb, v.video_url);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Free videos</h2>
          <p className="text-sm text-muted">Paste YouTube links, or upload short clips (≤{MAX_MB}MB).</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setDraft(empty()); setFile(null); }}>+ Add video</button>
      </div>
      {msg && <p className="text-sm text-accent">{msg}</p>}

      {draft && (
        <form onSubmit={save} className="card grid gap-4 p-6 md:grid-cols-2">
          <div className="flex gap-2 md:col-span-2">
            {(["youtube", "upload"] as const).map((s) => (
              <button type="button" key={s} onClick={() => setDraft({ ...draft, source: s })} className={`rounded-theme border px-4 py-2 text-sm ${draft.source === s ? "border-accent bg-accent/15 text-accent" : "border-line text-muted"}`}>
                {s === "youtube" ? "YouTube link" : "Upload file"}
              </button>
            ))}
          </div>
          <div className="md:col-span-2">
            <label className="label">Title *</label>
            <input required maxLength={150} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input" />
          </div>
          {draft.source === "youtube" ? (
            <div className="md:col-span-2">
              <label className="label">YouTube URL *</label>
              <input type="url" required placeholder="https://www.youtube.com/watch?v=…" value={draft.youtube_url} onChange={(e) => setDraft({ ...draft, youtube_url: e.target.value })} className="input" />
            </div>
          ) : (
            <div className="md:col-span-2">
              <label className="label">Video file (mp4/webm) {draft.video_url && "(leave empty to keep current)"}</label>
              <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input file:mr-3 file:rounded file:border-0 file:bg-accent file:px-3 file:py-1 file:text-bg" />
            </div>
          )}
          <div>
            <label className="label">Category</label>
            <input list="cats" placeholder="Strategy, Prop Firms, Risk…" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="input" />
            <datalist id="cats">{Array.from(new Set(rows.map((r) => r.category).filter(Boolean))).map((c) => <option key={c!} value={c!} />)}</datalist>
          </div>
          <div>
            <label className="label">Order (lower shows first)</label>
            <input type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: e.target.value })} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Description</label>
            <textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="input" />
          </div>
          <div className="flex gap-3 md:col-span-2">
            <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving… (uploads can take a minute)" : "Save"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card divide-y divide-line">
        {rows.map((v) => {
          const yt = youtubeId(v.youtube_url);
          return (
            <div key={v.id} className="flex items-center gap-4 p-4">
              <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded border border-line bg-surface2 text-xs text-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {yt ? <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" /> : "Upload"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{v.title}</p>
                <p className="text-xs text-muted">{v.category ?? "Uncategorised"} · order {v.sort_order} · {yt ? "YouTube" : "Uploaded"}</p>
              </div>
              <button
                className="text-sm text-muted hover:text-accent"
                onClick={() => {
                  setFile(null);
                  setDraft({ id: v.id, title: v.title, description: v.description ?? "", category: v.category ?? "", youtube_url: v.youtube_url ?? "", video_url: v.video_url, sort_order: String(v.sort_order), source: v.youtube_url ? "youtube" : "upload" });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Edit
              </button>
              <button className="text-sm text-muted hover:text-down" onClick={() => remove(v)}>Delete</button>
            </div>
          );
        })}
        {!rows.length && <p className="p-6 text-muted">No videos yet.</p>}
      </div>
    </div>
  );
}
