import type { Dive } from "@/lib/types";

/**
 * A small, hand-checked dive for component tests. Every position is a
 * mate-in-one whose accepted list is the complete set of mates, so tests do
 * not depend on engine output.
 */
export const fixtureDive: Dive = {
  number: 42,
  date: "2026-12-17",
  prompts: [
    {
      idx: 0,
      fen: "6k1/5ppp/8/8/8/8/5PPP/RR1Q2K1 w - - 0 1",
      taskType: "mate-in-1",
      taskText: "Deliver checkmate in one move.",
      timeLimitS: 30,
      accepted: [
        { uci: "a1a8", san: "Ra8#", eval: 100000, prior: 60 },
        { uci: "d1d8", san: "Qd8#", eval: 100000, prior: 25 },
        { uci: "b1b8", san: "Rb8#", eval: 100000, prior: 15 },
      ],
      bestLine: ["a1a8"],
    },
    {
      idx: 1,
      fen: "rr1q2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
      taskType: "mate-in-1",
      taskText: "Black to play: checkmate in one.",
      timeLimitS: 20,
      accepted: [
        { uci: "a8a1", san: "Ra1#", eval: 100000, prior: 50 },
        { uci: "b8b1", san: "Rb1#", eval: 100000, prior: 20 },
        { uci: "d8d1", san: "Qd1#", eval: 100000, prior: 30 },
      ],
      bestLine: ["a8a1"],
    },
    {
      idx: 2,
      fen: "k7/8/1K6/8/8/2Q5/8/3R4 w - - 0 1",
      taskType: "mate-in-1",
      taskText: "Deliver checkmate in one move.",
      timeLimitS: 30,
      accepted: [
        { uci: "c3h8", san: "Qh8#", eval: 100000, prior: 50 },
        { uci: "d1d8", san: "Rd8#", eval: 100000, prior: 30 },
        { uci: "c3c8", san: "Qc8#", eval: 100000, prior: 20 },
      ],
      bestLine: ["c3h8"],
    },
  ],
};
