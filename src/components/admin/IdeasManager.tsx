"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { IdeaStatus, TradeIdea } from "@/lib/types";
import { ideaMetrics, price, signed, validateLevels } from "@/lib/ideas";
import { fmtDate } from "@/lib/stats";
import { deleteMedia, uploadMedia } from "@/lib/upload";

type Draft = {
  id?: string;
  idea_date: string;
  instrument: string;
  direction: "long" | "short";
  timeframe: string;
  title: string;
  entry: string;
  stop: string;
  target: string;
  status: IdeaStatus;
  exit_price: string;
  note: string;
  chart_url: string | null;
};

const empty = (): Draft => ({
  idea_date: new Date().toISOString().slice(0, 10),
  instrument: "NQ",
  direction: "long",
  timeframe: "5m",
  title: "",
  entry: "",
  stop: "",
  target: "",
  status: "open",
  exit_price: "",
  note: "",
  chart_url: null,
});

const STATUS_STYLE: Record<IdeaStatus, string> = {
  open: "text-accent2",
  win: "text-up",
  loss: "text-down",
  breakeven: "text-muted",
};

export default function IdeasManager({ sb }: { sb: SupabaseClient }) {
  const [rows, setRows] = useState<TradeIdea[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("trade_ideas").select("*").order("idea_date", { ascending: false }).order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    setRows(
      (data ?? []).map((x) => ({
        ...(x as TradeIdea),
        entry: Number(x.entry),
        stop: Number(x.stop),
        target: Number(x.target),
        exit_price: x.exit_price === null ? null : Number(x.exit_price),
      }))
    );
  }, [sb]);
  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const entry = Number(draft.entry), stop = Number(draft.stop), target = Number(draft.target);
    const levelError = validateLevels(draft.direction, entry, stop, target);
    if (levelError) return setMsg(levelError);
    const exit = draft.exit_price.trim() === "" ? null : Number(draft.exit_price);
    if (exit !== null && !(exit > 0)) return setMsg("Exit price must be a price above 0, or left empty.");

    setBusy(true);
    setMsg("");
    try {
      let chart_url = draft.chart_url;
      if (file) {
        const newUrl = await uploadMedia(sb, file, "ideas");
        if (draft.chart_url) await deleteMedia(sb, draft.chart_url);
        chart_url = newUrl;
      }
      const row = {
        idea_date: draft.idea_date,
        instrument: draft.instrument.trim().toUpperCase() || "NQ",
        direction: draft.direction,
        timeframe: draft.timeframe.trim() || null,
        title: draft.title.trim(),
        entry,
        stop,
        target,
        status: draft.status,
        exit_price: draft.status === "open" ? null : exit,
        note: draft.note.trim() || null,
        chart_url,
      };
      const { error } = draft.id ? await sb.from("trade_ideas").update(row).eq("id", draft.id) : await sb.from("trade_ideas").insert(row);
      if (error) throw error;
      setDraft(null);
      setFile(null);
      setMsg("Saved ✓ (live on the site within ~30s)");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(i: TradeIdea, status: IdeaStatus) {
    const { error } = await sb.from("trade_ideas").update({ status, exit_price: status === "open" ? null : i.exit_price }).eq("id", i.id);
    if (error) return setMsg(error.message);
    setRows((r) => r.map((x) => (x.id === i.id ? { ...x, status } : x)));
    setMsg(`Marked "${i.title}" as ${status} ✓`);
  }

  async function remove(i: TradeIdea) {
    const { error } = await sb.from("trade_ideas").delete().eq("id", i.id);
    if (error) return setMsg(error.message);
    await deleteMedia(sb, i.chart_url);
    setConfirmDelete(null);
    load();
  }

  const set = (patch: Partial<Draft>) => draft && setDraft({ ...draft, ...patch });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Trade ideas</h2>
          <p className="text-sm text-muted">Post a setup before the trade, then mark it Win, Loss or Breakeven once it plays out.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setDraft(empty()); setFile(null); }}>+ New idea</button>
      </div>
      {msg && <p className="text-sm text-accent2">{msg}</p>}

      {draft && (
        <form onSubmit={save} className="card grid gap-4 p-6 md:grid-cols-4">
          <h3 className="font-semibold md:col-span-4">{draft.id ? "Edit idea" : "New idea"}</h3>
          <div className="md:col-span-4">
            <label className="label" htmlFor="i-title">Title *</label>
            <input id="i-title" required maxLength={120} placeholder="Long the reclaim of the overnight low" value={draft.title} onChange={(e) => set({ title: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-date">Date *</label>
            <input id="i-date" type="date" required value={draft.idea_date} onChange={(e) => set({ idea_date: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-inst">Instrument</label>
            <input id="i-inst" list="instruments" value={draft.instrument} onChange={(e) => set({ instrument: e.target.value })} className="input" />
            <datalist id="instruments">{["NQ", "MNQ", "ES", "MES"].map((x) => <option key={x} value={x} />)}</datalist>
          </div>
          <div>
            <label className="label" htmlFor="i-dir">Direction *</label>
            <select id="i-dir" value={draft.direction} onChange={(e) => set({ direction: e.target.value as "long" | "short" })} className="input">
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="i-tf">Timeframe</label>
            <input id="i-tf" placeholder="5m" maxLength={10} value={draft.timeframe} onChange={(e) => set({ timeframe: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-entry">Entry *</label>
            <input id="i-entry" type="number" step="0.25" min="0" required value={draft.entry} onChange={(e) => set({ entry: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-stop">Stop *</label>
            <input id="i-stop" type="number" step="0.25" min="0" required value={draft.stop} onChange={(e) => set({ stop: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-target">Target *</label>
            <input id="i-target" type="number" step="0.25" min="0" required value={draft.target} onChange={(e) => set({ target: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="i-status">Result</label>
            <select id="i-status" value={draft.status} onChange={(e) => set({ status: e.target.value as IdeaStatus })} className="input">
              <option value="open">Open (not played out yet)</option>
              <option value="win">Win</option>
              <option value="loss">Loss</option>
              <option value="breakeven">Breakeven</option>
            </select>
          </div>
          {draft.status !== "open" && (
            <div className="md:col-span-2">
              <label className="label" htmlFor="i-exit">Actual exit price (optional)</label>
              <input id="i-exit" type="number" step="0.25" min="0" placeholder="Leave empty if it hit the target or stop" value={draft.exit_price} onChange={(e) => set({ exit_price: e.target.value })} className="input" />
            </div>
          )}
          <div className={draft.status !== "open" ? "md:col-span-2" : "md:col-span-4"}>
            <label className="label" htmlFor="i-chart">Chart screenshot {draft.chart_url && "(leave empty to keep current)"}</label>
            <input id="i-chart" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input file:mr-3 file:rounded file:border-0 file:bg-accent file:px-3 file:py-1 file:text-white" />
          </div>
          <div className="md:col-span-4">
            <label className="label" htmlFor="i-note">Reasoning / notes</label>
            <textarea id="i-note" rows={3} maxLength={1500} placeholder="Why you're taking it, what invalidates it, how it played out" value={draft.note} onChange={(e) => set({ note: e.target.value })} className="input" />
          </div>
          <p className="text-xs text-muted md:col-span-4">No screenshot? The site draws the position (entry, stop, target) for you.</p>
          <div className="flex gap-3 md:col-span-4">
            <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card divide-y divide-line">
        {rows.map((i) => {
          const m = ideaMetrics(i);
          return (
            <div key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <span className={`w-16 font-mono text-xs font-bold uppercase ${i.direction === "long" ? "text-up" : "text-down"}`}>
                {i.direction === "long" ? "▲ Long" : "▼ Short"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{i.title}</p>
                <p className="font-mono text-xs text-muted">
                  {fmtDate(i.idea_date)} · {i.instrument} · E {price(i.entry)} / S {price(i.stop)} / T {price(i.target)}
                  {m.points !== null && ` · ${signed(m.points, 2)} pts`}
                </p>
              </div>
              <select
                value={i.status}
                onChange={(e) => setStatus(i, e.target.value as IdeaStatus)}
                className={`input w-auto py-1.5 font-mono text-xs uppercase ${STATUS_STYLE[i.status]}`}
                aria-label={`Result for ${i.title}`}
              >
                <option value="open">Open</option>
                <option value="win">Win</option>
                <option value="loss">Loss</option>
                <option value="breakeven">Breakeven</option>
              </select>
              <button
                className="text-sm text-muted hover:text-accent"
                onClick={() => {
                  setFile(null);
                  setDraft({
                    id: i.id,
                    idea_date: i.idea_date,
                    instrument: i.instrument,
                    direction: i.direction,
                    timeframe: i.timeframe ?? "",
                    title: i.title,
                    entry: String(i.entry),
                    stop: String(i.stop),
                    target: String(i.target),
                    status: i.status,
                    exit_price: i.exit_price === null ? "" : String(i.exit_price),
                    note: i.note ?? "",
                    chart_url: i.chart_url,
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Edit
              </button>
              {confirmDelete === i.id ? (
                <span className="flex items-center gap-2 text-sm">
                  <button className="text-down hover:underline" onClick={() => remove(i)}>Confirm delete</button>
                  <button className="text-muted hover:underline" onClick={() => setConfirmDelete(null)}>Cancel</button>
                </span>
              ) : (
                <button className="text-sm text-muted hover:text-down" onClick={() => setConfirmDelete(i.id)}>Delete</button>
              )}
            </div>
          );
        })}
        {!rows.length && <p className="p-6 text-muted">No trade ideas yet. Post the first one.</p>}
      </div>
    </div>
  );
}
