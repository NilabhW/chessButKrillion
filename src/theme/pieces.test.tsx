import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import {
  PIECE_CODES,
  buildPieces,
  defaultPieceSet,
  getPieceSet,
  pieceSets,
  pieceSrc,
} from "./pieces";

describe("piece sets", () => {
  it("knows all 12 piece codes", () => {
    expect(PIECE_CODES).toHaveLength(12);
    expect(new Set(PIECE_CODES).size).toBe(12);
  });

  it("defaults to cburnett and records its licence and author", () => {
    expect(defaultPieceSet.id).toBe("cburnett");
    expect(defaultPieceSet.author).toBe("Colin M.L. Burnett");
    expect(defaultPieceSet.license).toBe("GPL-2.0-or-later");
  });

  it("falls back to the default set for unknown ids", () => {
    expect(getPieceSet("nope")).toBe(defaultPieceSet);
    expect(getPieceSet(undefined)).toBe(defaultPieceSet);
  });

  it.each(Object.values(pieceSets))(
    "set '$id' ships an SVG file for every piece and a licence note",
    (set) => {
      for (const code of PIECE_CODES) {
        const file = join(process.cwd(), "public", pieceSrc(set.id, code));
        expect(existsSync(file), file).toBe(true);
        expect(readFileSync(file, "utf8").trimStart()).toMatch(/^<(\?xml|svg)/);
      }
      const licence = join(process.cwd(), "public", "pieces", set.id, "LICENSE.md");
      expect(existsSync(licence)).toBe(true);
    },
  );

  it("builds a renderer for every piece code", () => {
    const pieces = buildPieces("cburnett");
    expect(Object.keys(pieces).sort()).toEqual([...PIECE_CODES].sort());
  });

  it("renders a piece as an accessible image", () => {
    const pieces = buildPieces("cburnett");
    const { getByRole } = render(pieces.wK());
    const img = getByRole("img", { name: "white king" });
    expect(img).toHaveAttribute("src", "/pieces/cburnett/wK.svg");
    expect(img).toHaveAttribute("draggable", "false");
  });

  it("names black pieces too", () => {
    const pieces = buildPieces("cburnett");
    const { getByRole } = render(pieces.bN());
    expect(getByRole("img", { name: "black knight" })).toBeInTheDocument();
  });
});
