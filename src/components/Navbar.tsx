"use client";

import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "#stats", label: "Stats" },
  { href: "#payouts", label: "Payouts" },
  { href: "#videos", label: "Free Education" },
  { href: "#socials", label: "Socials" },
  { href: "#mentorship", label: "Mentorship" },
];

export default function Navbar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <a href="#top" className="flex min-w-0 items-center gap-2 text-lg tracking-tight">
          <span className="t-only flex min-w-0 items-center gap-2 font-display font-bold">
            <span className="text-accent2">&gt;_</span>
            <span className="truncate">{name}</span>
          </span>
          <span className="m-only brand-type chrome truncate pr-1 text-xl md:text-2xl">{name}</span>
        </a>
        <div className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted transition hover:text-accent">
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <button className="rounded-theme border border-line p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-line bg-bg/95 px-4 py-3 lg:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 text-muted hover:text-accent">
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
