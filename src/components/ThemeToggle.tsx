"use client";

import { useEffect, useState } from "react";

type Theme = "terminal" | "luxury";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("terminal");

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
    <div className="flex items-center rounded-theme border border-line bg-surface/80 p-1 text-xs font-mono" role="radiogroup" aria-label="Site theme">
      {(["terminal", "luxury"] as Theme[]).map((t) => (
        <button
          key={t}
          role="radio"
          aria-checked={theme === t}
          onClick={() => choose(t)}
          className={`rounded-theme px-2.5 py-1.5 uppercase sm:px-3 tracking-wider transition ${
            theme === t ? "bg-accent text-bg" : "text-muted hover:text-fg"
          }`}
        >
          {t === "terminal" ? "▮" : "◆"}
          <span className="ml-1.5 hidden sm:inline">{t === "terminal" ? "Terminal" : "Luxury"}</span>
        </button>
      ))}
    </div>
  );
}
