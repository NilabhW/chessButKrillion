import { Chess, type Square } from "chess.js";

export const START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type Color = "white" | "black";
export type PromotionPiece = "q" | "r" | "b" | "n";

export type Target = { square: string; isCapture: boolean };

export type ResolvedMove = {
  uci: string;
  san: string;
  from: string;
  to: string;
  fenAfter: string;
};

function load(fen: string): Chess | null {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

export function sideToMove(fen: string): Color {
  return fen.split(" ")[1] === "b" ? "black" : "white";
}

export function isOwnPiece(fen: string, square: string): boolean {
  const game = load(fen);
  if (!game) return false;
  const piece = game.get(square as Square);
  return !!piece && piece.color === game.turn();
}

export function legalTargets(fen: string, from: string): Target[] {
  const game = load(fen);
  if (!game) return [];
  const byTarget = new Map<string, Target>();
  for (const move of game.moves({ square: from as Square, verbose: true })) {
    // Promotions produce one move per piece; the square is listed once.
    if (!byTarget.has(move.to)) {
      byTarget.set(move.to, { square: move.to, isCapture: move.isCapture() || move.isEnPassant() });
    }
  }
  return [...byTarget.values()].sort((a, b) => a.square.localeCompare(b.square));
}

/**
 * chess.js accepts some impossible FENs. The one that matters here: the side
 * that is NOT to move must not be in check (it would mean the previous move
 * left its own king attacked).
 */
export function isLegalPosition(fen: string): boolean {
  const game = load(fen);
  if (!game) return false;
  const mover = game.turn();
  const opponent = mover === "w" ? "b" : "w";
  const king = game.findPiece({ type: "k", color: opponent })[0];
  return !!king && !game.isAttacked(king, mover);
}

export function checkedKingSquare(fen: string): string | null {
  const game = load(fen);
  if (!game || !game.inCheck()) return null;
  return game.findPiece({ type: "k", color: game.turn() })[0] ?? null;
}

export function resolveMove(
  fen: string,
  from: string,
  to: string,
  promotion: PromotionPiece = "q",
): ResolvedMove | null {
  const game = load(fen);
  if (!game) return null;
  try {
    const move = game.move({ from, to, promotion });
    return {
      uci: move.lan,
      san: move.san,
      from: move.from,
      to: move.to,
      fenAfter: move.after,
    };
  } catch {
    return null;
  }
}
