"use client";

import { useMemo, useState } from "react";
import { Chessboard, type ChessboardOptions } from "react-chessboard";
import {
  checkedKingSquare,
  isOwnPiece,
  legalTargets,
  resolveMove,
  sideToMove,
  type Color,
  type ResolvedMove,
} from "@/lib/chess";
import { getBoardTheme } from "@/theme/board";
import { getSquareStyles } from "@/theme/highlights";
import { buildPieces } from "@/theme/pieces";

export type BoardProps = {
  fen: string;
  /** Defaults to the side to move. */
  orientation?: Color;
  /** When false the board is display-only. Defaults to true. */
  interactive?: boolean;
  lastMove?: { from: string; to: string } | null;
  onMove?: (move: ResolvedMove) => void;
  themeId?: string;
  pieceSetId?: string;
  id?: string;
};

/**
 * Controlled chessboard: it reports legal moves through `onMove` and never
 * changes its own position. The parent decides what the next FEN is.
 */
export function Board({
  fen,
  orientation,
  interactive = true,
  lastMove = null,
  onMove,
  themeId,
  pieceSetId,
  id = "chession-board",
}: BoardProps) {
  const theme = getBoardTheme(themeId);
  const pieces = useMemo(() => buildPieces(pieceSetId), [pieceSetId]);
  // Selection is tied to the position it was made in, so it resets on a new FEN.
  const [selection, setSelection] = useState<{ fen: string; square: string } | null>(null);
  const selected = selection?.fen === fen ? selection.square : null;

  const targets = useMemo(
    () => (selected ? legalTargets(fen, selected) : []),
    [fen, selected],
  );

  const squareStyles = useMemo(
    () =>
      getSquareStyles({
        theme,
        lastMove,
        selected,
        targets,
        checkSquare: checkedKingSquare(fen),
      }),
    [theme, lastMove, selected, targets, fen],
  );

  function select(square: string | null) {
    setSelection(square ? { fen, square } : null);
  }

  function tryMove(from: string, to: string): boolean {
    const move = resolveMove(fen, from, to);
    select(null);
    if (!move) return false;
    onMove?.(move);
    return true;
  }

  function handleSquareClick({ square }: { square: string }) {
    if (!interactive) return;
    if (square === selected) return select(null);
    if (isOwnPiece(fen, square)) return select(square);
    if (selected) tryMove(selected, square);
  }

  const options: ChessboardOptions = {
    id,
    position: fen,
    boardOrientation: orientation ?? sideToMove(fen),
    pieces,
    squareStyles,
    lightSquareStyle: { backgroundColor: theme.lightSquare },
    darkSquareStyle: { backgroundColor: theme.darkSquare },
    lightSquareNotationStyle: { color: theme.lightNotation },
    darkSquareNotationStyle: { color: theme.darkNotation },
    allowDragging: interactive,
    allowDrawingArrows: true,
    canDragPiece: ({ square }) => interactive && !!square && isOwnPiece(fen, square),
    onPieceDrag: ({ square }) => {
      if (square) select(square);
    },
    onPieceDrop: ({ sourceSquare, targetSquare }) =>
      !!targetSquare && interactive && tryMove(sourceSquare, targetSquare),
    onSquareClick: handleSquareClick,
  };

  return <Chessboard options={options} />;
}
