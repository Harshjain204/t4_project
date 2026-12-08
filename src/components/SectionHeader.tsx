import { Bolt } from "./Lightning";

export default function SectionHeader({ eyebrow, title, subtitle, className = "mb-12" }: { eyebrow: string; title: string; subtitle?: string; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.3em] text-accent2">
        <Bolt className="h-4 w-4 text-accent drop-shadow-[0_0_6px_rgb(var(--accent))]" />
        {eyebrow}
      </p>
      <h2 className="section-title text-3xl md:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
    </div>
  );
}
