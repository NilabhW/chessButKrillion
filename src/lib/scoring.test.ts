import { describe, expect, it } from "vitest";
import {
  MIN_CORRECT_SCORE,
  TIERS,
  moveShares,
  scoreAnswer,
  scoreForShare,
  tierForShare,
  totalScore,
} from "./scoring";
import type { AcceptedMove } from "./types";

const accepted: AcceptedMove[] = [
  { uci: "a1a8", san: "Ra8#", eval: 100000, prior: 60 },
  { uci: "d1d8", san: "Qd8#", eval: 100000, prior: 25 },
  { uci: "b1b8", san: "Rb8#", eval: 100000, prior: 15 },
];

describe("moveShares", () => {
  it("uses priors as pseudo-counts when there is no player data", () => {
    expect(moveShares(accepted)).toEqual({ a1a8: 0.6, d1d8: 0.25, b1b8: 0.15 });
  });

  it("blends real counts with the priors", () => {
    const shares = moveShares(accepted, { b1b8: 100 });
    // (15 + 100) / (100 + 100)
    expect(shares.b1b8).toBeCloseTo(0.575);
    expect(shares.a1a8).toBeCloseTo(0.3);
  });

  it("ignores counts for moves that are not accepted", () => {
    expect(moveShares(accepted, { h2h3: 500 })).toEqual(moveShares(accepted));
  });

  it("shares sum to 1", () => {
    const total = Object.values(moveShares(accepted, { d1d8: 7 })).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1);
  });

  it("returns an empty map when there are no accepted moves", () => {
    expect(moveShares([])).toEqual({});
  });
});

describe("scoreForShare", () => {
  it("rewards rare moves", () => {
    expect(scoreForShare(0.6)).toBe(40);
    expect(scoreForShare(0.15)).toBe(85);
    expect(scoreForShare(0)).toBe(100);
  });

  it("never gives a correct answer less than the minimum", () => {
    expect(scoreForShare(1)).toBe(MIN_CORRECT_SCORE);
    expect(scoreForShare(0.95)).toBe(MIN_CORRECT_SCORE);
  });
});

describe("tierForShare", () => {
  it("orders tiers from common to rare", () => {
    expect(tierForShare(0.6)).toBe("book");
    expect(tierForShare(0.3)).toBe("sharp");
    expect(tierForShare(0.15)).toBe("brilliant");
    expect(tierForShare(0.05)).toBe("engine");
    expect(tierForShare(0.01)).toBe("one-in-a-million");
  });

  it("puts each boundary in the more common tier", () => {
    expect(tierForShare(0.4)).toBe("book");
    expect(tierForShare(0.2)).toBe("sharp");
    expect(tierForShare(0.08)).toBe("brilliant");
    expect(tierForShare(0.02)).toBe("engine");
  });

  it("has a label for every tier, including a miss", () => {
    for (const id of ["miss", "book", "sharp", "brilliant", "engine", "one-in-a-million"]) {
      expect(TIERS[id as keyof typeof TIERS].label).toBeTruthy();
    }
  });
});

describe("scoreAnswer", () => {
  it("scores a correct move by its rarity", () => {
    expect(scoreAnswer(accepted, "b1b8")).toEqual({
      uci: "b1b8",
      san: "Rb8#",
      correct: true,
      share: 0.15,
      score: 85,
      tier: "brilliant",
    });
  });

  it("gives a wrong move zero", () => {
    expect(scoreAnswer(accepted, "h2h3", { san: "h3" })).toEqual({
      uci: "h2h3",
      san: "h3",
      correct: false,
      share: null,
      score: 0,
      tier: "miss",
    });
  });

  it("gives no answer (time ran out) zero", () => {
    expect(scoreAnswer(accepted, null)).toEqual({
      uci: null,
      san: null,
      correct: false,
      share: null,
      score: 0,
      tier: "miss",
    });
  });

  it("uses live counts when given", () => {
    expect(scoreAnswer(accepted, "a1a8", { counts: { a1a8: 0, d1d8: 900 } }).tier).toBe("engine");
  });
});

describe("totalScore", () => {
  it("adds up prompt scores", () => {
    expect(totalScore([{ score: 40 }, { score: 0 }, { score: 85 }])).toBe(125);
    expect(totalScore([])).toBe(0);
  });
});
