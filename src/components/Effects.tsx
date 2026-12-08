"use client";

import { useEffect, useState } from "react";

/**
 * Site-wide finishing touches:
 * - a soft spotlight on cards that follows the pointer
 * - sections slide in as they scroll into view
 * - a back-to-top button whose ring fills as you scroll
 * All of it respects "reduce motion".
 */
export default function Effects() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  // Card spotlight
  useEffect(() => {
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(".card") as HTMLElement | null;
      if (last && last !== card) {
        last.style.removeProperty("--mx");
        last.style.removeProperty("--my");
      }
      last = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  // Scroll reveal. Content is visible without JavaScript; the hidden start state only applies once this runs.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sections = Array.from(document.querySelectorAll("main > section:not(#top)"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    sections.forEach((s) => {
      // Already on screen at load: show it straight away.
      if (s.getBoundingClientRect().top < window.innerHeight * 0.88) s.classList.add("revealed");
      else io.observe(s);
    });
    document.documentElement.classList.add("reveal-ready");
    return () => io.disconnect();
  }, []);

  // Back-to-top ring
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setShowTop(window.scrollY > 700);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const C = 2 * Math.PI * 20;
  return (
    <button
      id="to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      tabIndex={showTop ? 0 : -1}
      className={`fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-bg/80 text-accent2 backdrop-blur transition duration-300 hover:text-white hover:shadow-glow ${
        showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r="20" fill="none" stroke="rgb(var(--border))" strokeWidth="2" />
        <circle
          data-ring
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="rgb(var(--accent-2))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - progress)}
        />
      </svg>
      <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
