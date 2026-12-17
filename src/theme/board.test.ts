import { describe, expect, it } from "vitest";
import {
  boardThemes,
  defaultBoardTheme,
  getBoardTheme,
  type BoardTheme,
} from "./board";

const COLOR = /^(#[0-9a-f]{6}([0-9a-f]{2})?|rgba?\([\d\s.,]+\))$/i;

function allColors(theme: BoardTheme): string[] {
  return [
    theme.lightSquare,
    theme.darkSquare,
    theme.lightNotation,
    theme.darkNotation,
    ...Object.values(theme.highlight),
  ];
}

describe("board themes", () => {
  it("defaults to the Chess.com-like green theme", () => {
    expect(defaultBoardTheme.id).toBe("green");
    expect(defaultBoardTheme.lightSquare.toLowerCase()).toBe("#ebecd0");
    expect(defaultBoardTheme.darkSquare.toLowerCase()).toBe("#739552");
  });

  it("registers the default theme in the theme map", () => {
    expect(boardThemes[defaultBoardTheme.id]).toBe(defaultBoardTheme);
  });

  it.each(Object.values(boardThemes))(
    "theme '$id' uses only valid CSS colour tokens",
    (theme) => {
      for (const color of allColors(theme)) {
        expect(color).toMatch(COLOR);
      }
    },
  );

  it.each(Object.values(boardThemes))(
    "theme '$id' draws coordinates in the opposite square colour",
    (theme) => {
      expect(theme.lightNotation).toBe(theme.darkSquare);
      expect(theme.darkNotation).toBe(theme.lightSquare);
      expect(theme.lightSquare).not.toBe(theme.darkSquare);
    },
  );

  it("defines every highlight token the board needs", () => {
    expect(Object.keys(defaultBoardTheme.highlight).sort()).toEqual(
      ["check", "lastMove", "legalCapture", "legalDot", "selected"].sort(),
    );
  });

  it("looks themes up by id and falls back to the default", () => {
    expect(getBoardTheme("green")).toBe(defaultBoardTheme);
    expect(getBoardTheme("does-not-exist")).toBe(defaultBoardTheme);
    expect(getBoardTheme(undefined)).toBe(defaultBoardTheme);
  });
});
