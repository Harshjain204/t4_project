export default function SectionHeader({ cmd, eyebrow, title, subtitle }: { cmd: string; eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-12 max-w-3xl">
      <p className="t-only mb-3 font-mono text-sm text-accent">
        $ {cmd}
        <span className="animate-blink">▌</span>
      </p>
      <p className="l-only mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-accent">{eyebrow}</p>
      <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
    </div>
  );
}
