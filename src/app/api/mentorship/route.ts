import { NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase";

// Best-effort, per-instance rate limit. The DB insert policy is the real gate.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 3;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: pretend success for bots.
  if (str(body.company, 100)) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const contact = str(body.contact, 200) || null;
  const experience = str(body.experience, 60);
  const funded_status = str(body.funded_status, 60) || null;
  const goals = str(body.goals, 2000);

  if (!name || !experience) return NextResponse.json({ error: "Please fill in all required fields." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (goals.length < 20) return NextResponse.json({ error: "Tell me a bit more about your goals (20+ characters)." }, { status: 400 });

  const sb = getServerClient();
  if (!sb) {
    // Demo mode: nothing is stored.
    return NextResponse.json({ ok: true, demo: true });
  }

  const { error } = await sb.from("mentorship_requests").insert({ name, email, contact, experience, funded_status, goals });
  if (error) {
    console.error("mentorship insert failed", error);
    return NextResponse.json({ error: "Could not submit right now. Please try again." }, { status: 500 });
  }

  recent.push(now);
  hits.set(ip, recent);
  return NextResponse.json({ ok: true });
}
