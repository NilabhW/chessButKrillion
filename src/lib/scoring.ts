import type { AcceptedMove } from "./types";

/** A correct answer never scores less than this, however common it is. */
export const MIN_CORRECT_SCORE = 10;

export type TierId = "miss" | "book" | "sharp" | "brilliant" | "engine" | "one-in-a-million";

/**
 * Rarity tiers. `below` is the exclusive upper bound on a move's share for
 * that tier; tiers are checked from rarest to most common. Labels are
 * placeholders until the UI pass.
 */
export const TIERS: Record<TierId, { label: string; below: number }> = {
  "one-in-a-million": { label: "One in a Million", below: 0.02 },
  engine: { label: "Engine-approved", below: 0.08 },
  brilliant: { label: "Brilliant", below: 0.2 },
  sharp: { label: "Sharp", below: 0.4 },
  book: { label: "Book move", below: Infinity },
  miss: { label: "Miss", below: -Infinity },
};

const RARITY_ORDER: TierId[] = ["one-in-a-million", "engine", "brilliant", "sharp", "book"];

export type MoveCounts = Record<string, number>;

/**
 * Fraction of players expected to pick each accepted move. Priors act as
 * pseudo-counts, so real counts take over as players arrive.
 */
export function moveShares(accepted: AcceptedMove[], counts: MoveCounts = {}): Record<string, number> {
  const weights = accepted.map((m) => m.prior + (counts[m.uci] ?? 0));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return {};
  return Object.fromEntries(accepted.map((m, i) => [m.uci, weights[i] / total]));
}

export function scoreForShare(share: number): number {
  return Math.max(MIN_CORRECT_SCORE, Math.round(100 * (1 - share)));
}

export function tierForShare(share: number): TierId {
  return RARITY_ORDER.find((id) => share < TIERS[id].below) ?? "book";
}

export type AnswerResult = {
  uci: string | null;
  san: string | null;
  correct: boolean;
  /** Share of players who picked this move; null for misses. */
  share: number | null;
  score: number;
  tier: TierId;
};

export function scoreAnswer(
  accepted: AcceptedMove[],
  uci: string | null,
  options: { counts?: MoveCounts; san?: string } = {},
): AnswerResult {
  const hit = uci ? accepted.find((m) => m.uci === uci) : undefined;
  if (!hit) {
    return { uci, san: options.san ?? null, correct: false, share: null, score: 0, tier: "miss" };
  }
  const share = moveShares(accepted, options.counts)[hit.uci];
  return {
    uci: hit.uci,
    san: hit.san,
    correct: true,
    share,
    score: scoreForShare(share),
    tier: tierForShare(share),
  };
}

export function totalScore(results: { score: number }[]): number {
  return results.reduce((sum, r) => sum + r.score, 0);
}
