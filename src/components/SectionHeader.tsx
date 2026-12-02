import { Bolt } from "./Lightning";

export default function SectionHeader({ cmd, eyebrow, title, subtitle }: { cmd: string; eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-12 max-w-3xl">
      <p className="t-only mb-3 font-mono text-sm text-accent2">
        $ {cmd}
        <span className="animate-blink">▌</span>
      </p>
      <p className="m-only mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-accent2">
        <Bolt className="h-4 w-4 text-accent drop-shadow-[0_0_6px_rgb(var(--accent))]" />
        {eyebrow}
      </p>
      <h2 className="section-title font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
    </div>
  );
}
