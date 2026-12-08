export default function Footer({ name }: { name: string }) {
  return (
    <footer className="border-t border-line px-4 py-12 md:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="chrome font-mono text-lg font-bold uppercase">{name}</p>
          <p className="font-mono text-xs text-muted">© {new Date().getFullYear()} · All rights reserved</p>
        </div>
        <div className="rounded-theme border border-line bg-surface/60 p-5 text-xs leading-relaxed text-muted">
          <p className="mb-2 font-semibold uppercase tracking-wider text-fg/80">Risk disclosure</p>
          <p>
            Futures trading involves substantial risk of loss and is not suitable for every investor. Past performance, including the payouts shown on this site,
            is not indicative of future results. Prop firm payouts reflect funded or simulated trading programs operated by third parties and are not a guarantee
            of earnings. All content here, including free videos and mentorship, is for educational purposes only and is not financial or investment advice.
            Never trade with money you cannot afford to lose.
          </p>
        </div>
      </div>
    </footer>
  );
}
