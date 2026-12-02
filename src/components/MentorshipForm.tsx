"use client";

import { useState } from "react";
import SectionHeader from "./SectionHeader";
import { Bolt } from "./Lightning";

const perks = [
  "Live screen-share sessions reviewing YOUR trades",
  "A personalised NQ / MNQ trading plan and risk rules",
  "Prop firm evaluation strategy: pass and keep the account",
  "Psychology and discipline accountability",
];

export default function MentorshipForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/mentorship", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setState("error");
    }
  }

  return (
    <section id="mentorship" className="section-pad">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHeader
            cmd="./apply --mentorship"
            eyebrow="1-on-1 Mentorship"
            title="Trade with a funded trader in your corner"
            subtitle="Limited spots. Tell me about your trading and goals. I personally review every request and reach out to discuss whether we're a fit and the terms."
          />
          <ul className="space-y-3">
            {perks.map((p) => (
              <li key={p} className="flex gap-3">
                <span className="mt-0.5 text-accent">
                  <span className="t-only font-mono">[✓]</span>
                  <span className="m-only"><Bolt className="h-4 w-4" /></span>
                </span>
                <span className="text-fg/90">{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6 md:p-8">
          {state === "done" ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-3xl text-accent">✓</div>
              <h3 className="font-display text-2xl font-bold">Request received</h3>
              <p className="mt-3 max-w-sm text-muted">Thanks for reaching out. I&apos;ll review your application and contact you personally to talk through the details.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              {/* Honeypot: hidden from humans, catches bots */}
              <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="name">Full name *</label>
                  <input id="name" name="name" required maxLength={100} className="input" />
                </div>
                <div>
                  <label className="label" htmlFor="email">Email *</label>
                  <input id="email" name="email" type="email" required maxLength={200} className="input" />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="contact">Discord / Telegram / WhatsApp (optional)</label>
                <input id="contact" name="contact" maxLength={200} placeholder="@handle or number" className="input" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="experience">Trading experience *</label>
                  <select id="experience" name="experience" required className="input" defaultValue="">
                    <option value="" disabled>Select…</option>
                    <option>Brand new (0-6 months)</option>
                    <option>Beginner (6-12 months)</option>
                    <option>Intermediate (1-3 years)</option>
                    <option>Advanced (3+ years)</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="funded_status">Prop firm status</label>
                  <select id="funded_status" name="funded_status" className="input" defaultValue="">
                    <option value="">Select…</option>
                    <option>Not started yet</option>
                    <option>In an evaluation</option>
                    <option>Funded, no payouts yet</option>
                    <option>Funded and getting paid</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="goals">Your goals and biggest struggle *</label>
                <textarea id="goals" name="goals" required minLength={20} maxLength={2000} rows={5} className="input resize-y" placeholder="What are you trying to achieve and what's holding you back?" />
              </div>
              {state === "error" && <p className="text-sm text-down">{error}</p>}
              <button type="submit" disabled={state === "sending"} className="btn btn-primary w-full disabled:opacity-60">
                {state === "sending" ? "Sending…" : "Send Mentorship Request"}
              </button>
              <p className="text-center text-xs text-muted">No payment now. Terms are discussed personally after review.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
