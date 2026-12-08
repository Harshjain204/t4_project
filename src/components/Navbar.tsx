"use client";

import { useEffect, useState } from "react";

/**
 * `home`: true on the homepage (links scroll), false on other pages (links go back to the homepage).
 * `ideasHref`: where the Trade Ideas link goes ("#ideas" or "/trade-ideas").
 */
export default function Navbar({ name, home = true, ideasHref = "#ideas" }: { name: string; home?: boolean; ideasHref?: string }) {
  const at = (hash: string) => (home ? hash : `/${hash}`);
  const ideasLink = ideasHref.startsWith("#") ? at(ideasHref) : ideasHref;
  const links = [
    { href: at("#payouts"), label: "Payouts" },
    { href: ideasLink, label: "Trade Ideas" },
    { href: at("#videos"), label: "Free Education" },
    { href: at("#socials"), label: "Socials" },
    { href: at("#mentorship"), label: "Mentorship" },
  ];
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(home ? "" : ideasLink);

  // Scroll progress beam
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Highlight the section currently on screen
  useEffect(() => {
    if (!home) return;
    const sections = links.filter((l) => l.href.startsWith("#")).map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <a href={home ? "#top" : "/"} className="flex min-w-0 items-center font-mono text-lg font-bold uppercase tracking-tight md:text-xl">
          <span className="chrome glint truncate">{name}</span>
          <span className="ml-0.5 animate-blink text-accent2" aria-hidden>▌</span>
        </a>
        <div className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? "true" : undefined}
              className={`relative py-1 font-mono text-xs uppercase tracking-[0.14em] transition ${
                active === l.href ? "text-fg" : "text-muted hover:text-accent2"
              }`}
            >
              {l.label}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-px bg-accent2 shadow-[0_0_8px_rgb(var(--accent-2))] transition-transform duration-300 ${
                  active === l.href ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </a>
          ))}
        </div>
        <div className="hidden lg:block">
          <a href={at("#mentorship")} className="btn btn-primary px-5 py-2 text-xs">Apply</a>
        </div>
        <button className="rounded-theme border border-line p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="border-t border-line bg-bg/95 px-4 py-3 lg:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 font-mono text-sm uppercase tracking-widest text-muted hover:text-accent2">
              {l.label}
            </a>
          ))}
        </div>
      )}
      <div
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-accent to-accent2 shadow-[0_0_10px_rgb(var(--accent))]"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />
    </header>
  );
}
