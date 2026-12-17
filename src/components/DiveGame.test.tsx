import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DiveGame } from "./DiveGame";
import { fixtureDive } from "@/test/fixtures";

function square(container: HTMLElement, id: string) {
  const el = container.querySelector<HTMLElement>(`[data-square="${id}"]`);
  if (!el) throw new Error(`square ${id} not rendered`);
  return el;
}

async function start() {
  const user = userEvent.setup();
  const view = render(<DiveGame dive={fixtureDive} />);
  await user.click(screen.getByRole("button", { name: /start/i }));
  return { user, ...view };
}

async function play(user: ReturnType<typeof userEvent.setup>, container: HTMLElement, from: string, to: string) {
  await user.click(square(container, from));
  await user.click(square(container, to));
  await user.click(screen.getByRole("button", { name: /confirm/i }));
}

afterEach(() => {
  vi.useRealTimers();
});

describe("<DiveGame />", () => {
  it("opens on an intro that explains the rules", () => {
    render(<DiveGame dive={fixtureDive} />);
    expect(screen.getByRole("heading", { name: /daily dive #42/i })).toBeInTheDocument();
    expect(screen.getByText(/3 positions/i)).toBeInTheDocument();
    expect(screen.getByText(/rarer/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start/i })).toBeInTheDocument();
  });

  it("shows the first prompt with its counter, task and timer", async () => {
    const { container } = await start();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByText("Deliver checkmate in one move.")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /time left/i })).toBeInTheDocument();
    expect(container.querySelectorAll("[data-square]")).toHaveLength(64);
  });

  it("asks for confirmation before submitting, and undo puts the piece back", async () => {
    const { user, container } = await start();
    await user.click(square(container, "a1"));
    await user.click(square(container, "a8"));

    expect(screen.getByText(/your move: ra8#/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /undo/i }));
    expect(screen.queryByText(/your move/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /confirm/i })).not.toBeInTheDocument();
  });

  it("scores a correct move by its rarity and lists every correct move", async () => {
    const { user, container } = await start();
    await play(user, container, "b1", "b8");

    const feedback = screen.getByRole("region", { name: /result/i });
    expect(within(feedback).getByText(/correct/i)).toBeInTheDocument();
    expect(within(feedback).getByText("Brilliant")).toBeInTheDocument();
    expect(within(feedback).getByText(/15% of players/i)).toBeInTheDocument();
    expect(within(feedback).getByText("+85")).toBeInTheDocument();

    const list = within(feedback).getByRole("list", { name: /correct moves/i });
    const items = within(list).getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual([
      expect.stringContaining("Ra8#"),
      expect.stringContaining("Qd8#"),
      expect.stringContaining("Rb8#"),
    ]);
  });

  it("gives a wrong move zero and still shows the correct moves", async () => {
    const { user, container } = await start();
    await play(user, container, "h2", "h3");

    const feedback = screen.getByRole("region", { name: /result/i });
    expect(within(feedback).getByText(/not a correct move/i)).toBeInTheDocument();
    expect(within(feedback).getByText("+0")).toBeInTheDocument();
    expect(within(feedback).getByRole("list", { name: /correct moves/i })).toBeInTheDocument();
  });

  it("locks the board after answering", async () => {
    const { user, container } = await start();
    await play(user, container, "a1", "a8");
    await user.click(square(container, "d1"));
    expect(screen.queryByRole("button", { name: /confirm/i })).not.toBeInTheDocument();
  });

  it("orients the board towards the side to move", async () => {
    const { user, container } = await start();
    expect(container.querySelector("[data-square]")!.getAttribute("data-square")).toBe("a8");
    await play(user, container, "a1", "a8");
    await user.click(screen.getByRole("button", { name: /next position/i }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(container.querySelector("[data-square]")!.getAttribute("data-square")).toBe("h1");
  });

  it("records a miss when the timer runs out", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<DiveGame dive={fixtureDive} />);
    await user.click(screen.getByRole("button", { name: /start/i }));

    act(() => vi.advanceTimersByTime(31_000));

    const feedback = screen.getByRole("region", { name: /result/i });
    expect(within(feedback).getByText(/time's up/i)).toBeInTheDocument();
    expect(within(feedback).getByText("+0")).toBeInTheDocument();
  });

  it("ends with a results screen totalling every prompt", async () => {
    const { user, container } = await start();

    await play(user, container, "b1", "b8"); // 85
    await user.click(screen.getByRole("button", { name: /next position/i }));
    await play(user, container, "a8", "a1"); // share 0.5 -> 50
    await user.click(screen.getByRole("button", { name: /next position/i }));
    await play(user, container, "h1", "h2"); // wrong -> 0
    await user.click(screen.getByRole("button", { name: /see results/i }));

    const results = screen.getByRole("region", { name: /dive results/i });
    expect(within(results).getByText("135")).toBeInTheDocument();
    expect(within(results).getByText(/of 300/i)).toBeInTheDocument();
    const rows = within(results).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent(/Rb8#.*Brilliant.*85/);
    expect(rows[1]).toHaveTextContent(/Ra1#.*Book move.*50/);
    expect(rows[2]).toHaveTextContent(/Qh2.*Miss.*0/);
  });

  it("can be played again from the results screen", async () => {
    const { user, container } = await start();
    for (let i = 0; i < 3; i++) {
      const p = fixtureDive.prompts[i];
      const [from, to] = [p.accepted[0].uci.slice(0, 2), p.accepted[0].uci.slice(2, 4)];
      await play(user, container, from, to);
      await user.click(screen.getByRole("button", { name: i < 2 ? /next position/i : /see results/i }));
    }
    await user.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByRole("button", { name: /start/i })).toBeInTheDocument();
  });
});
