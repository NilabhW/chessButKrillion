import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Page from "./page";
import { sampleDive } from "@/data/sample-dive";

describe("home page", () => {
  it("shows the game title and the Daily Dive intro", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "Chession" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: new RegExp(`daily dive #${sampleDive.number}`, "i") }),
    ).toBeInTheDocument();
    expect(screen.getByText(/7 positions/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start/i })).toBeInTheDocument();
  });

  it("links to the practice board", () => {
    render(<Page />);
    expect(screen.getByRole("link", { name: /practice board/i })).toHaveAttribute("href", "/playground");
  });
});
