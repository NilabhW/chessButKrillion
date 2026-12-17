import type { CSSProperties, JSX } from "react";

export const PIECE_CODES = [
  "wP", "wN", "wB", "wR", "wQ", "wK",
  "bP", "bN", "bB", "bR", "bQ", "bK",
] as const;
export type PieceCode = (typeof PIECE_CODES)[number];

export type PieceSet = {
  id: string;
  name: string;
  author: string;
  /** SPDX licence id. Must permit commercial use. */
  license: string;
  source: string;
};

/**
 * Piece sets are SVGs in `public/pieces/<id>/<code>.svg`, each folder with
 * its own LICENSE.md. Add a set by dropping files there and registering it.
 */
export const pieceSets: Record<string, PieceSet> = {
  cburnett: {
    id: "cburnett",
    name: "Cburnett",
    author: "Colin M.L. Burnett",
    license: "GPL-2.0-or-later",
    source: "https://github.com/lichess-org/lila/tree/master/public/piece/cburnett",
  },
};

export const defaultPieceSet = pieceSets.cburnett;

export function getPieceSet(id: string | undefined): PieceSet {
  return (id && pieceSets[id]) || defaultPieceSet;
}

export function pieceSrc(setId: string, code: PieceCode): string {
  return `/pieces/${setId}/${code}.svg`;
}

const COLOR_NAME = { w: "white", b: "black" } as const;
const PIECE_NAME = {
  P: "pawn", N: "knight", B: "bishop", R: "rook", Q: "queen", K: "king",
} as const;

function pieceLabel(code: PieceCode): string {
  const color = COLOR_NAME[code[0] as "w" | "b"];
  const piece = PIECE_NAME[code[1] as keyof typeof PIECE_NAME];
  return `${color} ${piece}`;
}

type PieceRenderer = (props?: { svgStyle?: CSSProperties }) => JSX.Element;

/** Builds the `pieces` option for react-chessboard. */
export function buildPieces(setId?: string): Record<PieceCode, PieceRenderer> {
  const set = getPieceSet(setId);
  return Object.fromEntries(
    PIECE_CODES.map((code) => [
      code,
      (props?: { svgStyle?: CSSProperties }) => (
        // A plain <img> keeps piece sets as static, swappable files.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={pieceSrc(set.id, code)}
          alt={pieceLabel(code)}
          draggable={false}
          style={{ width: "100%", height: "100%", display: "block", ...props?.svgStyle }}
        />
      ),
    ]),
  ) as Record<PieceCode, PieceRenderer>;
}
