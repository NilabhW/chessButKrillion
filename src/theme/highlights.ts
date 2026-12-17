import type { CSSProperties } from "react";
import type { Target } from "@/lib/chess";
import type { BoardTheme } from "./board";

export type HighlightInput = {
  theme: BoardTheme;
  lastMove?: { from: string; to: string } | null;
  selected?: string | null;
  targets?: Target[];
  checkSquare?: string | null;
};

const dot = (color: string) =>
  `radial-gradient(circle, ${color} 22%, transparent 23%)`;
const ring = (color: string) =>
  `radial-gradient(circle, transparent 79%, ${color} 80%)`;
const checkGlow = (color: string) =>
  `radial-gradient(ellipse at center, ${color} 0%, ${color} 25%, transparent 89%)`;

/**
 * Builds react-chessboard `squareStyles` from game state. Background tint
 * (last move / selection) and background images (dots, rings, check) are
 * layered so a square can show more than one marker.
 */
export function getSquareStyles({
  theme,
  lastMove,
  selected,
  targets = [],
  checkSquare,
}: HighlightInput): Record<string, CSSProperties> {
  const tint: Record<string, string> = {};
  const images: Record<string, string[]> = {};
  const addImage = (square: string, image: string) => {
    (images[square] ??= []).push(image);
  };

  if (lastMove) {
    tint[lastMove.from] = theme.highlight.lastMove;
    tint[lastMove.to] = theme.highlight.lastMove;
  }
  if (selected) tint[selected] = theme.highlight.selected;

  for (const target of targets) {
    addImage(
      target.square,
      target.isCapture
        ? ring(theme.highlight.legalCapture)
        : dot(theme.highlight.legalDot),
    );
  }
  // Listed last so it sits underneath move markers.
  if (checkSquare) addImage(checkSquare, checkGlow(theme.highlight.check));

  const styles: Record<string, CSSProperties> = {};
  for (const square of new Set([...Object.keys(tint), ...Object.keys(images)])) {
    const style: CSSProperties = {};
    if (tint[square]) style.backgroundColor = tint[square];
    if (images[square]) style.backgroundImage = images[square].join(", ");
    styles[square] = style;
  }
  return styles;
}
