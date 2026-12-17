import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Page from "./page";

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
    expect(square(container, "e4").querySelector('[data-piece="wP"]')).not.toBeNull();
    expect(screen.getByText(/black to move/i)).toBeInTheDocument();

    await user.click(square(container, "e7"));
    await user.click(square(container, "e5"));
    expect(square(container, "e5").querySelector('[data-piece="bP"]')).not.toBeNull();
    expect(screen.getByText(/white to move/i)).toBeInTheDocument();
  });

  it("resets the playground to the starting position", async () => {
    const user = userEvent.setup();
    const { container } = render(<Page />);

    await user.click(square(container, "g1"));
    await user.click(square(container, "f3"));
    await user.click(screen.getByRole("button", { name: /reset/i }));

    expect(square(container, "g1").querySelector('[data-piece="wN"]')).not.toBeNull();
    expect(square(container, "f3").querySelector("[data-piece]")).toBeNull();
    expect(screen.getByText(/white to move/i)).toBeInTheDocument();
  });
});
