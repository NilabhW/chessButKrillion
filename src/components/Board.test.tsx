import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Board } from "./Board";
import { START_FEN } from "@/lib/chess";

const AFTER_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
const FOOLS_MATE = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

function squares(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-square]"));
}

function square(container: HTMLElement, id: string) {
  const el = container.querySelector<HTMLElement>(`[data-square="${id}"]`);
  if (!el) throw new Error(`square ${id} not rendered`);
  return el;
}

/** react-chessboard applies `squareStyles` to the square's last child. */
function overlay(container: HTMLElement, id: string) {
  return square(container, id).lastElementChild as HTMLElement;
}

describe("<Board />", () => {
  it("renders 64 squares and the 32 starting pieces", () => {
    const { container, getAllByRole } = render(<Board fen={START_FEN} />);
    expect(squares(container)).toHaveLength(64);
    expect(getAllByRole("img")).toHaveLength(32);
  });

  it("orients the board towards the side to move by default", () => {
    const white = render(<Board fen={START_FEN} />);
    expect(squares(white.container)[0].dataset.square).toBe("a8");
    white.unmount();

    const black = render(<Board fen={AFTER_E4} />);
    expect(squares(black.container)[0].dataset.square).toBe("h1");
  });

  it("lets an explicit orientation override the default", () => {
    const { container } = render(<Board fen={AFTER_E4} orientation="white" />);
    expect(squares(container)[0].dataset.square).toBe("a8");
  });

  it("paints squares with the default green theme", () => {
    const { container } = render(<Board fen={START_FEN} />);
    expect(square(container, "a1").style.backgroundColor).toBe("rgb(115, 149, 82)");
    expect(square(container, "h1").style.backgroundColor).toBe("rgb(235, 236, 208)");
  });

  it("shows the selected piece and its legal targets on click", async () => {
    const user = userEvent.setup();
    const { container } = render(<Board fen={START_FEN} />);

    await user.click(square(container, "e2"));

    expect(overlay(container, "e2").style.backgroundColor).not.toBe("");
    expect(overlay(container, "e3").style.backgroundImage).toContain("radial-gradient");
    expect(overlay(container, "e4").style.backgroundImage).toContain("radial-gradient");
    expect(overlay(container, "e5").style.backgroundImage).toBe("");
  });

  it("reports a legal click-click move as UCI and SAN", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(<Board fen={START_FEN} onMove={onMove} />);

    await user.click(square(container, "e2"));
    await user.click(square(container, "e4"));

    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith(
      expect.objectContaining({ uci: "e2e4", san: "e4", from: "e2", to: "e4" }),
    );
  });

  it("ignores an illegal destination and clears the selection", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(<Board fen={START_FEN} onMove={onMove} />);

    await user.click(square(container, "e2"));
    await user.click(square(container, "e5"));

    expect(onMove).not.toHaveBeenCalled();
    expect(overlay(container, "e4").style.backgroundImage).toBe("");
  });

  it("switches selection when another own piece is clicked", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(<Board fen={START_FEN} onMove={onMove} />);

    await user.click(square(container, "e2"));
    await user.click(square(container, "d2"));
    await user.click(square(container, "d4"));

    expect(onMove).toHaveBeenCalledWith(expect.objectContaining({ uci: "d2d4" }));
  });

  it("deselects when the selected square is clicked again", async () => {
    const user = userEvent.setup();
    const { container } = render(<Board fen={START_FEN} />);

    await user.click(square(container, "e2"));
    await user.click(square(container, "e2"));

    expect(overlay(container, "e4").style.backgroundImage).toBe("");
  });

  it("does not select the opponent's pieces", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(<Board fen={START_FEN} onMove={onMove} />);

    await user.click(square(container, "e7"));
    await user.click(square(container, "e5"));

    expect(onMove).not.toHaveBeenCalled();
    expect(overlay(container, "e6").style.backgroundImage).toBe("");
  });

  it("is read-only when not interactive", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const { container } = render(
      <Board fen={START_FEN} onMove={onMove} interactive={false} />,
    );

    await user.click(square(container, "e2"));
    await user.click(square(container, "e4"));

    expect(onMove).not.toHaveBeenCalled();
    expect(overlay(container, "e4").style.backgroundImage).toBe("");
  });

  it("highlights the last move", () => {
    const { container } = render(
      <Board fen={AFTER_E4} lastMove={{ from: "e2", to: "e4" }} />,
    );
    expect(overlay(container, "e2").style.backgroundColor).not.toBe("");
    expect(overlay(container, "e4").style.backgroundColor).not.toBe("");
    expect(overlay(container, "d2").style.backgroundColor).toBe("");
  });

  it("marks a king in check", () => {
    const { container } = render(<Board fen={FOOLS_MATE} />);
    expect(overlay(container, "e1").style.backgroundImage).toContain("radial-gradient");
  });
});
