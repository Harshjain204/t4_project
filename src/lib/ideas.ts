import type { TradeIdea } from "./types";

/** NQ/MNQ prices tick in quarters, so always show two decimals. */
export const price = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const signed = (n: number, digits = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(digits)}`;

export function ideaMetrics(i: TradeIdea) {
  const dir = i.direction === "long" ? 1 : -1;
  const risk = Math.abs(i.entry - i.stop);
  const reward = Math.abs(i.target - i.entry);
  const exit =
    i.exit_price ?? (i.status === "win" ? i.target : i.status === "loss" ? i.stop : i.status === "breakeven" ? i.entry : null);
  const points = exit === null ? null : (exit - i.entry) * dir;
  return {
    risk,
    reward,
    rr: risk ? reward / risk : null,
    exit,
    points,
    r: points !== null && risk ? points / risk : null,
  };
}

/** Checks that stop and target sit on the right side of the entry. Returns an error message or null. */
export function validateLevels(direction: "long" | "short", entry: number, stop: number, target: number): string | null {
  if (![entry, stop, target].every((n) => Number.isFinite(n) && n > 0)) return "Entry, stop and target must be prices above 0.";
  if (direction === "long" && !(stop < entry && entry < target)) return "For a long, the stop must be below the entry and the target above it.";
  if (direction === "short" && !(target < entry && entry < stop)) return "For a short, the stop must be above the entry and the target below it.";
  return null;
}
