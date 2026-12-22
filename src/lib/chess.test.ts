import { describe, expect, it } from "vitest";
import {
  START_FEN,
  checkedKingSquare,
  isLegalPosition,
  isOwnPiece,
  legalTargets,
  resolveMove,
  sideToMove,
} from "./chess";

const AFTER_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
// 1.e4 d5 — white can capture on d5
const SCANDI = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2";
// white pawn e5, black just played f7-f5 — en passant on f6 is legal
const EN_PASSANT = "rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3";
// Fool's mate: white king on e1 is in check (and mated)
const FOOLS_MATE = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
// White pawn about to promote
const PROMOTION = "8/P7/8/8/8/8/8/k6K w - - 0 1";

describe("sideToMove", () => {
  it("reads the active colour from the FEN", () => {
    expect(sideToMove(START_FEN)).toBe("white");
    expect(sideToMove(AFTER_E4)).toBe("black");
  });
});

describe("isOwnPiece", () => {
  it("is true only for pieces of the side to move", () => {
    expect(isOwnPiece(START_FEN, "e2")).toBe(true);
    expect(isOwnPiece(START_FEN, "e7")).toBe(false);
    expect(isOwnPiece(START_FEN, "e4")).toBe(false);
    expect(isOwnPiece(AFTER_E4, "e7")).toBe(true);
  });
});

describe("legalTargets", () => {
  it("lists the destination squares of a piece, sorted", () => {
    expect(legalTargets(START_FEN, "e2")).toEqual([
      { square: "e3", isCapture: false },
      { square: "e4", isCapture: false },
    ]);
    expect(legalTargets(START_FEN, "g1").map((t) => t.square)).toEqual([
      "f3",
      "h3",
    ]);
  });

  it("returns nothing for empty squares or the opponent's pieces", () => {
    expect(legalTargets(START_FEN, "e4")).toEqual([]);
    expect(legalTargets(START_FEN, "e7")).toEqual([]);
  });

  it("flags captures", () => {
    expect(legalTargets(SCANDI, "e4")).toEqual([
      { square: "d5", isCapture: true },
      { square: "e5", isCapture: false },
    ]);
  });

  it("treats en passant as a capture", () => {
    expect(legalTargets(EN_PASSANT, "e5")).toEqual(
      expect.arrayContaining([
        { square: "e6", isCapture: false },
        { square: "f6", isCapture: true },
      ]),
    );
  });

  it("lists a promotion square only once", () => {
    expect(legalTargets(PROMOTION, "a7")).toEqual([
      { square: "a8", isCapture: false },
    ]);
  });
});

describe("checkedKingSquare", () => {
  it("returns the square of the king in check", () => {
    expect(checkedKingSquare(FOOLS_MATE)).toBe("e1");
  });

  it("returns null when nobody is in check", () => {
    expect(checkedKingSquare(START_FEN)).toBeNull();
  });
});

describe("resolveMove", () => {
  it("turns a legal from/to pair into UCI and SAN plus the new FEN", () => {
    const move = resolveMove(START_FEN, "e2", "e4");
    expect(move).not.toBeNull();
    expect(move!.uci).toBe("e2e4");
    expect(move!.san).toBe("e4");
    expect(move!.from).toBe("e2");
    expect(move!.to).toBe("e4");
    expect(sideToMove(move!.fenAfter)).toBe("black");
  });

  it("returns null for illegal moves", () => {
    expect(resolveMove(START_FEN, "e2", "e5")).toBeNull();
    expect(resolveMove(START_FEN, "e7", "e5")).toBeNull();
    expect(resolveMove(START_FEN, "e4", "e5")).toBeNull();
  });

  it("returns null for malformed input instead of throwing", () => {
    expect(resolveMove(START_FEN, "z9", "e4")).toBeNull();
    expect(resolveMove("not a fen", "e2", "e4")).toBeNull();
  });

  it("promotes to a queen by default", () => {
    const move = resolveMove(PROMOTION, "a7", "a8");
    expect(move!.uci).toBe("a7a8q");
    expect(move!.san.startsWith("a8=Q")).toBe(true);
  });

  it("supports under-promotion", () => {
    expect(resolveMove(PROMOTION, "a7", "a8", "n")!.uci).toBe("a7a8n");
  });
});

describe("isLegalPosition", () => {
  it("accepts ordinary positions", () => {
    expect(isLegalPosition(START_FEN)).toBe(true);
    expect(isLegalPosition(FOOLS_MATE)).toBe(true);
  });

  it("rejects a position where the side NOT to move is in check", () => {
    // White queen on h1 already attacks the black king on a8, yet it is White to move.
    expect(isLegalPosition("k7/8/1K6/8/8/6R1/8/7Q w - - 0 1")).toBe(false);
    expect(isLegalPosition("4k3/8/8/8/8/8/4R3/4K3 w - - 0 1")).toBe(false);
  });

  it("rejects unparseable FENs", () => {
    expect(isLegalPosition("not a fen")).toBe(false);
  });
});
