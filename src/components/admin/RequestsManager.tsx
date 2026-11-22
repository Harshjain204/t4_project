"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { MentorshipRequest, RequestStatus } from "@/lib/types";

const STATUSES: RequestStatus[] = ["new", "contacted", "accepted", "declined"];
const color: Record<RequestStatus, string> = {
  new: "bg-accent/20 text-accent",
  contacted: "bg-accent2/20 text-accent2",
  accepted: "bg-up/20 text-up",
  declined: "bg-down/20 text-down",
};

export default function RequestsManager({ sb }: { sb: SupabaseClient }) {
  const [rows, setRows] = useState<MentorshipRequest[]>([]);
  const [filter, setFilter] = useState<RequestStatus | "all">("new");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await sb.from("mentorship_requests").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message);
    setRows((data ?? []) as MentorshipRequest[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  async function update(id: string, patch: Partial<MentorshipRequest>) {
    const { error } = await sb.from("mentorship_requests").update(patch).eq("id", id);
    if (error) return setMsg(error.message);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    setMsg("Updated ✓");
  }

  async function remove(id: string) {
    if (!confirm("Delete this request permanently?")) return;
    const { error } = await sb.from("mentorship_requests").delete().eq("id", id);
    if (error) return setMsg(error.message);
    setRows((r) => r.filter((x) => x.id !== id));
  }

  const counts = Object.fromEntries(STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<RequestStatus, number>;
  const list = rows.filter((r) => filter === "all" || r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">Mentorship requests</h2>
        <button onClick={load} className="btn btn-ghost py-2">↻ Refresh</button>
      </div>
      {msg && <p className="text-sm text-accent">{msg}</p>}

      <div className="flex flex-wrap gap-2">
        {(["all", ...STATUSES] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-theme border px-3 py-1.5 text-sm capitalize ${filter === s ? "border-accent bg-accent/15 text-accent" : "border-line text-muted"}`}>
            {s} ({s === "all" ? rows.length : counts[s]})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((r) => {
          const open = openId === r.id;
          return (
            <div key={r.id} className="card overflow-hidden">
              <button onClick={() => setOpenId(open ? null : r.id)} className="flex w-full flex-wrap items-center gap-3 p-4 text-left">
                <span className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${color[r.status]}`}>{r.status}</span>
                <span className="font-semibold">{r.name}</span>
                <span className="text-sm text-muted">{r.experience}</span>
                <span className="ml-auto text-xs text-muted">{new Date(r.created_at).toLocaleString()}</span>
              </button>
              {open && (
                <div className="space-y-4 border-t border-line p-4">
                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <div><p className="label">Email</p><a className="text-accent hover:underline" href={`mailto:${r.email}?subject=${encodeURIComponent("Your mentorship request")}`}>{r.email}</a></div>
                    <div><p className="label">Contact</p><p>{r.contact || "-"}</p></div>
                    <div><p className="label">Prop firm status</p><p>{r.funded_status || "-"}</p></div>
                  </div>
                  <div>
                    <p className="label">Goals and struggles</p>
                    <p className="whitespace-pre-wrap text-sm">{r.goals}</p>
                  </div>
                  <div>
                    <p className="label">Private notes</p>
                    <textarea
                      rows={3}
                      className="input"
                      value={notes[r.id] ?? r.admin_notes ?? ""}
                      onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                      placeholder="Call scheduled, terms discussed, etc."
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={r.status} onChange={(e) => update(r.id, { status: e.target.value as RequestStatus })} className="input w-auto py-2 capitalize">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="btn btn-primary py-2" onClick={() => update(r.id, { admin_notes: notes[r.id] ?? r.admin_notes })}>Save notes</button>
                    <button className="ml-auto text-sm text-muted hover:text-down" onClick={() => remove(r.id)}>Delete</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {!list.length && <p className="card p-6 text-muted">No {filter === "all" ? "" : filter} requests.</p>}
      </div>
    </div>
  );
}
