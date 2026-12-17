import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Page from "./page";

/** The board animates moves (~300 ms) before committing the new position. */
async function expectPiece(container: HTMLElement, id: string, piece: string | null) {
  await waitFor(() => {
    const found = square(container, id).querySelector(piece ? `[data-piece="${piece}"]` : "[data-piece]");
    if (piece) expect(found).not.toBeNull();
    else expect(found).toBeNull();
  });
}

function square(container: HTMLElement, id: string) {
  const el = container.querySelector<HTMLElement>(`[data-square="${id}"]`);
  if (!el) throw new Error(`square ${id} not rendered`);
  return el;
}

describe("home page (phase 1 playground)", () => {
  it("shows the game title and a board", () => {
    const { container } = render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "Chession" })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-square]")).toHaveLength(64);
  });

  it("lets you play moves for both sides on the playground board", async () => {
    const user = userEvent.setup();
    const { container } = render(<Page />);

    await user.click(square(container, "e2"));
    await user.click(square(container, "e4"));
    await expectPiece(container, "e4", "wP");
    expect(screen.getByText(/black to move/i)).toBeInTheDocument();

    await user.click(square(container, "e7"));
    await user.click(square(container, "e5"));
    await expectPiece(container, "e5", "bP");
    expect(screen.getByText(/white to move/i)).toBeInTheDocument();
  });

  it("resets the playground to the starting position", async () => {
    const user = userEvent.setup();
    const { container } = render(<Page />);

    await user.click(square(container, "g1"));
    await user.click(square(container, "f3"));
    await expectPiece(container, "f3", "wN");
    await user.click(screen.getByRole("button", { name: /reset/i }));

    await expectPiece(container, "g1", "wN");
    await expectPiece(container, "f3", null);
    expect(screen.getByText(/white to move/i)).toBeInTheDocument();
  });
});
