"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import PayoutsManager from "@/components/admin/PayoutsManager";
import VideosManager from "@/components/admin/VideosManager";
import IdeasManager from "@/components/admin/IdeasManager";
import RequestsManager from "@/components/admin/RequestsManager";
import SettingsManager from "@/components/admin/SettingsManager";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase";

type Tab = "requests" | "payouts" | "ideas" | "videos" | "settings";

export default function AdminPage() {
  const sb = getBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("requests");

  const checkAdmin = useCallback(
    async (s: Session | null) => {
      if (!sb || !s) return setIsAdmin(null);
      const { data } = await sb.from("admins").select("user_id").eq("user_id", s.user.id).maybeSingle();
      setIsAdmin(Boolean(data));
    },
    [sb]
  );

  useEffect(() => {
    if (!sb) return setLoading(false);
    sb.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await checkAdmin(data.session);
      setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      checkAdmin(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, checkAdmin]);

  if (!isSupabaseConfigured || !sb) {
    return (
      <Shell>
        <div className="card mx-auto max-w-lg p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Admin not connected yet</h1>
          <p className="mt-3 text-muted">
            Add <code className="text-accent">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-accent">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your environment
            variables, then redeploy. Full steps are in the README.
          </p>
        </div>
      </Shell>
    );
  }

  if (loading) return <Shell><p className="text-center text-muted">Loading…</p></Shell>;
  if (!session) return <Shell><Login /></Shell>;

  if (!isAdmin) {
    return (
      <Shell onSignOut={() => sb.auth.signOut()}>
        <div className="card mx-auto max-w-lg p-8 text-center">
          <h1 className="font-display text-2xl font-bold">{isAdmin === null ? "Checking access…" : "Not authorised"}</h1>
          {isAdmin === false && (
            <p className="mt-3 text-muted">
              You&apos;re signed in as {session.user.email}, but this account isn&apos;t in the <code>admins</code> table. Run the SQL at the bottom of
              <code> supabase/schema.sql</code> with this email.
            </p>
          )}
        </div>
      </Shell>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "requests", label: "Mentorship Requests" },
    { id: "payouts", label: "Payouts" },
    { id: "ideas", label: "Trade Ideas" },
    { id: "videos", label: "Videos" },
    { id: "settings", label: "Profile & Socials" },
  ];

  return (
    <Shell email={session.user.email} onSignOut={() => sb.auth.signOut()}>
      <div className="mb-8 flex flex-wrap gap-2 border-b border-line pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-theme px-4 py-2 text-sm transition ${tab === t.id ? "bg-accent text-white" : "text-muted hover:bg-surface2 hover:text-fg"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "requests" && <RequestsManager sb={sb} />}
      {tab === "payouts" && <PayoutsManager sb={sb} />}
      {tab === "ideas" && <IdeasManager sb={sb} />}
      {tab === "videos" && <VideosManager sb={sb} />}
      {tab === "settings" && <SettingsManager sb={sb} />}
    </Shell>
  );
}

function Shell({ children, email, onSignOut }: { children: React.ReactNode; email?: string; onSignOut?: () => void }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-4">
            <a href="/" className="font-display font-bold"><span className="text-accent">&gt;_</span> Admin</a>
            <a href="/" target="_blank" className="text-sm text-muted hover:text-accent">View site ↗</a>
          </div>
          <div className="flex items-center gap-3">
            {email && <span className="hidden text-xs text-muted sm:inline">{email}</span>}
            {onSignOut && <button onClick={onSignOut} className="text-sm text-muted hover:text-down">Sign out</button>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
    </div>
  );
}

function Login() {
  const sb = getBrowserClient()!;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) setErr(error.message);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-8">
      <h1 className="font-display text-2xl font-bold">Sign in</h1>
      <div>
        <label className="label" htmlFor="em">Email</label>
        <input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="pw">Password</label>
        <input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" />
      </div>
      {err && <p className="text-sm text-down">{err}</p>}
      <button disabled={busy} className="btn btn-primary w-full disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
