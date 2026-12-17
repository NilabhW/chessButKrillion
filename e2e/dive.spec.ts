import { expect, test } from "@playwright/test";
import { Chess } from "chess.js";
import { sampleDive } from "../src/data/sample-dive";
import { moveShares, scoreForShare } from "../src/lib/scoring";
import { clickMove, expectAllPieceImagesLoaded, watchConsole } from "./helpers";

test.describe("daily dive prototype", () => {
  test("plays all 7 prompts through to the results screen", async ({ page }) => {
    const problems = watchConsole(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: `Daily Dive #${sampleDive.number}` })).toBeVisible();
    await page.getByRole("button", { name: /start/i }).click();

    let expected = 0;
    for (const [i, prompt] of sampleDive.prompts.entries()) {
      await expect(page.getByText(`${i + 1} / 7`)).toBeVisible();
      await expect(page.getByText(prompt.taskText)).toBeVisible();
      await expectAllPieceImagesLoaded(page);

      // Play the rarest correct move.
      const shares = moveShares(prompt.accepted);
      const rarest = [...prompt.accepted].sort((a, b) => shares[a.uci] - shares[b.uci])[0];
      expected += scoreForShare(shares[rarest.uci]);
      await clickMove(page, rarest.uci.slice(0, 2), rarest.uci.slice(2, 4));
      await page.getByRole("button", { name: /confirm/i }).click();

      const result = page.getByRole("region", { name: /result/i });
      await expect(result.getByText(/^correct/i)).toBeVisible();
      await page.getByRole("button", { name: i < 6 ? /next position/i : /see results/i }).click();
    }

    const results = page.getByRole("region", { name: /dive results/i });
    await expect(results.getByText(String(expected), { exact: true })).toBeVisible();
    await expect(results.getByRole("row")).toHaveCount(8);
    expect(problems).toEqual([]);
  });

  test("a wrong move scores zero and reveals the answers", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /start/i }).click();
    const prompt = sampleDive.prompts[0];
    const accepted = new Set(prompt.accepted.map((m) => m.uci));
    const wrong = new Chess(prompt.fen)
      .moves({ verbose: true })
      .map((m) => m.lan)
      .find((uci) => !accepted.has(uci) && uci.length === 4)!;
    await clickMove(page, wrong.slice(0, 2), wrong.slice(2, 4));
    await page.getByRole("button", { name: /confirm/i }).click();
    const result = page.getByRole("region", { name: /result/i });
    await expect(result.getByText("+0")).toBeVisible();
    await expect(result.getByRole("list", { name: /correct moves/i }).getByRole("listitem")).toHaveCount(
      prompt.accepted.length,
    );
  });

  test("dragging a piece also proposes a move", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse drag is a desktop interaction");
    const { dragMove } = await import("./helpers");
    await page.goto("/");
    await page.getByRole("button", { name: /start/i }).click();
    const m = sampleDive.prompts[0].accepted[0];
    await dragMove(page, m.uci.slice(0, 2), m.uci.slice(2, 4));
    await expect(page.getByText(new RegExp(`your move: ${m.san.replace(/[+#]/g, "\\$&")}`, "i"))).toBeVisible();
  });
});
