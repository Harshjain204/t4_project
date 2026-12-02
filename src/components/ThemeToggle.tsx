"use client";

import { useEffect, useState } from "react";
import { Bolt } from "./Lightning";

type Theme = "terminal" | "mindset";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("mindset");

  useEffect(() => {
    const current = document.documentElement.dataset.theme as Theme | undefined;
    if (current) setTheme(current);
  }, []);

  const choose = (t: Theme) => {
    setTheme(t);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch {}
  };

  return (
    <div className="flex items-center rounded-theme border border-line bg-surface/80 p-1 text-xs font-mono" role="radiogroup" aria-label="Site design">
      {(["mindset", "terminal"] as Theme[]).map((t) => (
        <button
          key={t}
          role="radio"
          aria-checked={theme === t}
          aria-label={t === "terminal" ? "Terminal design" : "Mindset design"}
          onClick={() => choose(t)}
          className={`flex items-center rounded-theme px-2.5 py-1.5 uppercase tracking-wider transition sm:px-3 ${
            theme === t ? "bg-accent text-white" : "text-muted hover:text-fg"
          }`}
        >
          {t === "terminal" ? <span aria-hidden>&gt;_</span> : <Bolt className="h-3.5 w-3.5" />}
          <span className="ml-1.5 hidden sm:inline">{t === "terminal" ? "Terminal" : "Mindset"}</span>
        </button>
      ))}
    </div>
  );
}
