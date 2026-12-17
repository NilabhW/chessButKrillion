import type { Dive } from "@/lib/types";

/**
 * Hand-picked sample dive for the phase 2 prototype. Replaced by generated
 * dives in phase 3.
 *
 * How the accepted moves were chosen:
 * - mate-in-1: every mating move, computed with chess.js (and checked for
 *   completeness by validateDive).
 * - other prompts: every legal move evaluated with Stockfish 19
 *   (stockfish.js, depth 16, MultiPV over all moves). Thresholds, from the
 *   side to move: winning-move >= +3.00 (prompt 1) / +1.50 (prompt 4),
 *   hold >= -0.50, quiet-winner >= +3.00 with no capture or check.
 * - eval is in centipawns; forced mates are stored as +/-100000.
 * - prior is a hand-set cold-start popularity weight (see docs/PLAN.md).
 */
export const sampleDive: Dive = {
  number: 1,
  date: "2026-12-17",
  prompts: [
    {
      idx: 0,
      fen: "6k1/5ppp/8/8/8/8/5PPP/RR1Q2K1 w - - 0 1",
      taskType: "mate-in-1",
      taskText: "Deliver checkmate in one move.",
      timeLimitS: 30,
      accepted: [
        {
          uci: "a1a8",
          san: "Ra8#",
          eval: 100000,
          prior: 45
        },
        {
          uci: "d1d8",
          san: "Qd8#",
          eval: 100000,
          prior: 40
        },
        {
          uci: "b1b8",
          san: "Rb8#",
          eval: 100000,
          prior: 15
        }
      ],
      bestLine: [
        "a1a8"
      ]
    },
    {
      idx: 1,
      fen: "r4rk1/ppp2ppp/8/3q4/4P3/1BN5/PP3PPP/3Q2K1 w - - 0 1",
      taskType: "winning-move",
      taskText: "Find a winning move.",
      timeLimitS: 30,
      accepted: [
        {
          uci: "c3d5",
          san: "Nxd5",
          eval: 876,
          prior: 30
        },
        {
          uci: "e4d5",
          san: "exd5",
          eval: 870,
          prior: 35
        },
        {
          uci: "d1d5",
          san: "Qxd5",
          eval: 870,
          prior: 20
        },
        {
          uci: "b3d5",
          san: "Bxd5",
          eval: 853,
          prior: 15
        }
      ],
      bestLine: [
        "c3d5",
        "a8d8",
        "d5e7",
        "g8h8",
        "d1g4",
        "d8e8"
      ]
    },
    {
      idx: 2,
      fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      taskType: "hold",
      taskText: "Black to play: find a move that doesn't lose.",
      timeLimitS: 30,
      accepted: [
        {
          uci: "g7g6",
          san: "g6",
          eval: 26,
          prior: 45
        },
        {
          uci: "d8e7",
          san: "Qe7",
          eval: 13,
          prior: 30
        },
        {
          uci: "d8f6",
          san: "Qf6",
          eval: -11,
          prior: 20
        },
        {
          uci: "g8h6",
          san: "Nh6",
          eval: -23,
          prior: 5
        }
      ],
      bestLine: [
        "g7g6",
        "h5f3",
        "g8f6",
        "g1e2",
        "f8g7",
        "d2d3"
      ]
    },
    {
      idx: 3,
      fen: "6k1/8/8/8/8/1q6/r4PPP/6K1 b - - 0 1",
      taskType: "mate-in-1",
      taskText: "Black to play: checkmate in one.",
      timeLimitS: 30,
      accepted: [
        {
          uci: "b3d1",
          san: "Qd1#",
          eval: 100000,
          prior: 45
        },
        {
          uci: "a2a1",
          san: "Ra1#",
          eval: 100000,
          prior: 35
        },
        {
          uci: "b3b1",
          san: "Qb1#",
          eval: 100000,
          prior: 20
        }
      ],
      bestLine: [
        "b3d1"
      ]
    },
    {
      idx: 4,
      fen: "rnb1kbnr/pp2pppp/8/2pp4/3P1B2/2N1P3/PqP2PPP/R2QKBNR w KQkq - 0 5",
      taskType: "winning-move",
      taskText: "Find a winning move.",
      timeLimitS: 45,
      accepted: [
        {
          uci: "c3d5",
          san: "Nxd5",
          eval: 564,
          prior: 30
        },
        {
          uci: "f1b5",
          san: "Bb5+",
          eval: 348,
          prior: 20
        },
        {
          uci: "c3b5",
          san: "Nb5",
          eval: 185,
          prior: 50
        }
      ],
      bestLine: [
        "c3d5",
        "e8d8",
        "g1f3",
        "g8f6",
        "a1b1",
        "b2a2"
      ]
    },
    {
      idx: 5,
      fen: "k7/8/1K6/8/8/6R1/8/7Q w - - 0 1",
      taskType: "mate-in-1",
      taskText: "Deliver checkmate in one move.",
      timeLimitS: 30,
      accepted: [
        {
          uci: "h1h8",
          san: "Qh8#",
          eval: 100000,
          prior: 50
        },
        {
          uci: "g3g8",
          san: "Rg8#",
          eval: 100000,
          prior: 35
        },
        {
          uci: "h1b7",
          san: "Qb7#",
          eval: 100000,
          prior: 15
        }
      ],
      bestLine: [
        "h1h8"
      ]
    },
    {
      idx: 6,
      fen: "r1bqkb1r/pppp1pp1/2n5/1B2p3/4P1p1/8/PPPP1PP1/RNBQNRK1 b kq - 1 7",
      taskType: "quiet-winner",
      taskText: "Black to play: find a winning quiet move (no captures, no checks).",
      timeLimitS: 45,
      accepted: [
        {
          uci: "d8h4",
          san: "Qh4",
          eval: 100000,
          prior: 40
        },
        {
          uci: "d8g5",
          san: "Qg5",
          eval: 884,
          prior: 25
        },
        {
          uci: "f7f5",
          san: "f5",
          eval: 540,
          prior: 15
        },
        {
          uci: "d7d5",
          san: "d5",
          eval: 360,
          prior: 12
        },
        {
          uci: "a7a6",
          san: "a6",
          eval: 341,
          prior: 3
        },
        {
          uci: "d7d6",
          san: "d6",
          eval: 328,
          prior: 5
        }
      ],
      bestLine: [
        "d8h4",
        "f2f4",
        "g4g3",
        "d1h5",
        "h8h5",
        "e1f3"
      ]
    }
  ]
};
