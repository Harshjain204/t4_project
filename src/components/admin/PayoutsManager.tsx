"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Payout } from "@/lib/types";
import { fmtDate, usd } from "@/lib/stats";
import { deleteMedia, uploadMedia } from "@/lib/upload";

const FIRMS = ["Topstep", "Apex Trader Funding", "Tradeify", "Take Profit Trader", "My Funded Futures", "Lucid Trading", "Alpha Futures", "Bulenox", "Earn2Trade"];

type Draft = { id?: string; firm: string; amount: string; payout_date: string; account_size: string; verify_url: string; note: string; image_url: string | null; lifetime: boolean };
const empty = (): Draft => ({ firm: "", amount: "", payout_date: new Date().toISOString().slice(0, 10), account_size: "", verify_url: "", note: "", image_url: null, lifetime: false });

export default function PayoutsManager({ sb }: { sb: SupabaseClient }) {
  const [rows, setRows] = useState<Payout[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await sb.from("payouts").select("*").order("payout_date", { ascending: false });
    if (error) setMsg(error.message);
    setRows(((data ?? []) as Payout[]).map((r) => ({ ...r, amount: Number(r.amount) })));
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setMsg("");
    try {
      let image_url = draft.image_url;
      if (file) {
        const newUrl = await uploadMedia(sb, file, "payouts");
        if (draft.image_url) await deleteMedia(sb, draft.image_url);
        image_url = newUrl;
      }
      const row = {
        firm: draft.firm.trim(),
        amount: Number(draft.amount),
        payout_date: draft.payout_date || null,
        lifetime: draft.lifetime,
        account_size: draft.account_size.trim() || null,
        verify_url: draft.verify_url.trim() || null,
        note: draft.note.trim() || null,
        image_url,
      };
      const { error } = draft.id ? await sb.from("payouts").update(row).eq("id", draft.id) : await sb.from("payouts").insert(row);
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

  async function remove(p: Payout) {
    if (!confirm(`Delete ${p.firm} payout of ${usd(p.amount)}?`)) return;
    const { error } = await sb.from("payouts").delete().eq("id", p.id);
    if (error) return setMsg(error.message);
    await deleteMedia(sb, p.image_url);
    load();
  }

  const total = rows.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Payouts</h2>
          <p className="text-sm text-muted">{rows.length} payouts · {usd(total)} total</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setDraft(empty()); setFile(null); }}>+ Add payout</button>
      </div>
      {msg && <p className="text-sm text-accent">{msg}</p>}

      {draft && (
        <form onSubmit={save} className="card grid gap-4 p-6 md:grid-cols-2">
          <h3 className="font-semibold md:col-span-2">{draft.id ? "Edit payout" : "New payout"}</h3>
          <div>
            <label className="label">Prop firm *</label>
            <input list="firms" required value={draft.firm} onChange={(e) => setDraft({ ...draft, firm: e.target.value })} className="input" />
            <datalist id="firms">{FIRMS.map((f) => <option key={f} value={f} />)}</datalist>
          </div>
          <div>
            <label className="label">Amount (USD) *</label>
            <input type="number" min="0.01" step="0.01" required value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Payout date (leave empty if the certificate has none)</label>
            <input type="date" value={draft.payout_date} onChange={(e) => setDraft({ ...draft, payout_date: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Account size</label>
            <input placeholder="e.g. 50K, 150K" value={draft.account_size} onChange={(e) => setDraft({ ...draft, account_size: e.target.value })} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Verification link (firm certificate page)</label>
            <input type="url" placeholder="https://…" value={draft.verify_url} onChange={(e) => setDraft({ ...draft, verify_url: e.target.value })} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Certificate image {draft.image_url && "(leave empty to keep current)"}</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="input file:mr-3 file:rounded file:border-0 file:bg-accent file:px-3 file:py-1 file:text-bg" />
            {draft.image_url && !file && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={draft.image_url} alt="" className="mt-3 h-24 rounded border border-line object-cover" />
            )}
          </div>
          <div className="md:col-span-2">
            <label className="label">Note (optional)</label>
            <input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm text-muted md:col-span-2">
            <input type="checkbox" checked={draft.lifetime} onChange={(e) => setDraft({ ...draft, lifetime: e.target.checked })} />
            Lifetime / cumulative certificate (shown first in the gallery with a Lifetime badge, left out of the payout ticker)
          </label>
          <div className="flex gap-3 md:col-span-2">
            <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card divide-y divide-line">
        {rows.map((p) => (
          <div key={p.id} className="flex items-center gap-4 p-4">
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded border border-line bg-surface2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{p.firm} <span className="text-up">{usd(p.amount, 2)}</span></p>
              <p className="text-xs text-muted">{fmtDate(p.payout_date) || "No date"}{p.lifetime ? " · lifetime" : ""}{p.account_size ? ` · ${p.account_size}` : ""}{p.verify_url ? " · verify link ✓" : ""}</p>
            </div>
            <button
              className="text-sm text-muted hover:text-accent"
              onClick={() => {
                setFile(null);
                setDraft({ id: p.id, firm: p.firm, amount: String(p.amount), payout_date: p.payout_date ?? "", account_size: p.account_size ?? "", verify_url: p.verify_url ?? "", note: p.note ?? "", image_url: p.image_url, lifetime: !!p.lifetime });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Edit
            </button>
            <button className="text-sm text-muted hover:text-down" onClick={() => remove(p)}>Delete</button>
          </div>
        ))}
        {!rows.length && <p className="p-6 text-muted">No payouts yet. Add the first one.</p>}
      </div>
    </div>
  );
}
