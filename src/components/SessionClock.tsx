"use client";

import { useEffect, useState } from "react";

/** Market-session status in New York time, the clock every NQ day trader lives by. */
function nyParts(d: Date) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour12: false,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => f.find((p) => p.type === t)?.value ?? "";
  const hour = Number(get("hour")) % 24;
  return { weekday: get("weekday"), hour, minute: Number(get("minute")), second: Number(get("second")) };
}

function status(d: Date) {
  const { weekday, hour, minute, second } = nyParts(d);
  const mins = hour * 60 + minute;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`;

  // CME Globex equity futures: Sun 18:00 to Fri 17:00 ET, daily halt 17:00-18:00.
  const globexOpen =
    (day === 0 && mins >= 18 * 60) ||
    (day >= 1 && day <= 4 && !(mins >= 17 * 60 && mins < 18 * 60)) ||
    (day === 5 && mins < 17 * 60);
  const weekday_ = day >= 1 && day <= 5;
  const rth = weekday_ && mins >= 9 * 60 + 30 && mins < 16 * 60;

  let countdown = "";
  if (weekday_ && mins < 9 * 60 + 30) {
    const left = (9 * 60 + 30) * 60 - (mins * 60 + second);
    const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
    countdown = `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }
  return { time, globexOpen, rth, countdown };
}

export default function SessionClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const s = now ? status(now) : null;
  const Dot = ({ on }: { on: boolean }) => (
    <span className={`inline-block h-2 w-2 rounded-full ${on ? "bg-up shadow-[0_0_10px_rgb(var(--up))]" : "bg-down"}`} />
  );

  return (
    <div className="card p-5 font-mono text-sm">
      <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-muted">
        <span>New York</span>
        <span>ET</span>
      </div>
      <div className="mb-4 text-3xl font-bold tabular-nums text-fg">{s?.time ?? "--:--:--"}</div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-muted">NY Session (RTH)</span>
          <span className="flex items-center gap-2">{s && <Dot on={s.rth} />}{s ? (s.rth ? "OPEN" : "CLOSED") : "…"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted">CME Globex · NQ</span>
          <span className="flex items-center gap-2">{s && <Dot on={s.globexOpen} />}{s ? (s.globexOpen ? "OPEN" : "CLOSED") : "…"}</span>
        </div>
        {s?.countdown && (
          <div className="flex items-center justify-between border-t border-line pt-2">
            <span className="text-muted">Opening bell in</span>
            <span className="text-accent">{s.countdown}</span>
          </div>
        )}
      </div>
    </div>
  );
}
