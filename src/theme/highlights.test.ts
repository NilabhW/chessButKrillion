import { describe, expect, it } from "vitest";
import { defaultBoardTheme as theme } from "./board";
import { getSquareStyles } from "./highlights";

describe("getSquareStyles", () => {
  it("returns no styles when nothing is highlighted", () => {
    expect(getSquareStyles({ theme })).toEqual({});
  });

  it("tints both squares of the last move", () => {
    const styles = getSquareStyles({
      theme,
      lastMove: { from: "e2", to: "e4" },
    });
    expect(styles.e2.backgroundColor).toBe(theme.highlight.lastMove);
    expect(styles.e4.backgroundColor).toBe(theme.highlight.lastMove);
  });

  it("tints the selected square, overriding the last-move tint", () => {
    const styles = getSquareStyles({
      theme,
      lastMove: { from: "g1", to: "f3" },
      selected: "f3",
    });
    expect(styles.f3.backgroundColor).toBe(theme.highlight.selected);
    expect(styles.g1.backgroundColor).toBe(theme.highlight.lastMove);
  });

  it("draws a dot on quiet targets and a ring on captures", () => {
    const styles = getSquareStyles({
      theme,
      targets: [
        { square: "e5", isCapture: false },
        { square: "d5", isCapture: true },
      ],
    });
    const dot = String(styles.e5.backgroundImage);
    const ring = String(styles.d5.backgroundImage);
    expect(dot).toContain("radial-gradient");
    expect(dot).toContain(theme.highlight.legalDot);
    expect(ring).toContain("radial-gradient");
    expect(ring).toContain(theme.highlight.legalCapture);
    expect(dot).not.toBe(ring);
  });

  it("marks a king in check", () => {
    const styles = getSquareStyles({ theme, checkSquare: "e1" });
    expect(String(styles.e1.backgroundImage)).toContain(theme.highlight.check);
  });

  it("keeps the background tint when a target sits on a last-move square", () => {
    const styles = getSquareStyles({
      theme,
      lastMove: { from: "e2", to: "e4" },
      targets: [{ square: "e4", isCapture: true }],
    });
    expect(styles.e4.backgroundColor).toBe(theme.highlight.lastMove);
    expect(String(styles.e4.backgroundImage)).toContain(
      theme.highlight.legalCapture,
    );
  });

  it("layers the check marker under a capture ring on the same square", () => {
    const styles = getSquareStyles({
      theme,
      checkSquare: "e8",
      targets: [{ square: "e8", isCapture: true }],
    });
    const image = String(styles.e8.backgroundImage);
    expect(image).toContain(theme.highlight.check);
    expect(image).toContain(theme.highlight.legalCapture);
  });
});
