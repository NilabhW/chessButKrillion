/**
 * Board colour themes. This is the single place to change how the board
 * looks; components read tokens from here and never hard-code colours.
 */
export type BoardTheme = {
  id: string;
  name: string;
  lightSquare: string;
  darkSquare: string;
  /** Coordinate label colour on light squares (the dark square colour). */
  lightNotation: string;
  /** Coordinate label colour on dark squares (the light square colour). */
  darkNotation: string;
  highlight: {
    lastMove: string;
    selected: string;
    legalDot: string;
    legalCapture: string;
    check: string;
  };
};

const LIGHT = "#ebecd0";
const DARK = "#739552";

/**
 * Chess.com-like green board. Colours are approximate and should be
 * checked against the live site with an eyedropper during the UI pass.
 */
export const greenTheme: BoardTheme = {
  id: "green",
  name: "Green",
  lightSquare: LIGHT,
  darkSquare: DARK,
  lightNotation: DARK,
  darkNotation: LIGHT,
  highlight: {
    lastMove: "rgba(255, 255, 51, 0.5)",
    selected: "rgba(255, 255, 51, 0.5)",
    legalDot: "rgba(0, 0, 0, 0.14)",
    legalCapture: "rgba(0, 0, 0, 0.14)",
    check: "rgba(235, 64, 52, 0.85)",
  },
};

export const boardThemes: Record<string, BoardTheme> = {
  [greenTheme.id]: greenTheme,
};

export const defaultBoardTheme = greenTheme;

export function getBoardTheme(id: string | undefined): BoardTheme {
  return (id && boardThemes[id]) || defaultBoardTheme;
}
