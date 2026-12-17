import { expect, test } from "@playwright/test";
import {
  clickMove,
  dragMove,
  expectAllPieceImagesLoaded,
  pieceOn,
  square,
  watchConsole,
} from "./helpers";

test.describe("practice board", () => {
  test("loads without console errors or hydration warnings", async ({ page }) => {
    const problems = watchConsole(page);
    await page.goto("/playground");
    await expect(page.getByRole("heading", { level: 1, name: "Practice board" })).toBeVisible();
    await expect(page.locator("[data-square]")).toHaveCount(64);
    await expect(page.locator("[data-piece]")).toHaveCount(32);
    await expectAllPieceImagesLoaded(page);
    // Give React time to hydrate and report mismatches.
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });

  test("plays a move by clicking", async ({ page }) => {
    await page.goto("/playground");
    await clickMove(page, "e2", "e4");
    await expect(pieceOn(page, "e4", "wP")).toBeVisible();
    await expect(page.getByText(/black to move/i)).toBeVisible();
  });

  test("plays a move by dragging", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse drag is a desktop interaction");
    await page.goto("/playground");
    await dragMove(page, "g1", "f3");
    await expect(pieceOn(page, "f3", "wN")).toBeVisible();
    await expect(square(page, "g1").locator("[data-piece]")).toHaveCount(0);
  });

  test("rejects an illegal drag and keeps the piece home", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse drag is a desktop interaction");
    await page.goto("/playground");
    await dragMove(page, "e2", "e5");
    await expect(pieceOn(page, "e2", "wP")).toBeVisible();
    await expect(page.getByText(/white to move/i)).toBeVisible();
  });

  test("board is square and fits the viewport without horizontal scroll", async ({ page }) => {
    await page.goto("/playground");
    const a8 = await square(page, "a8").boundingBox();
    const h1 = await square(page, "h1").boundingBox();
    const width = h1!.x + h1!.width - a8!.x;
    const height = h1!.y + h1!.height - a8!.y;
    expect(Math.abs(width - height)).toBeLessThan(2);
    const viewport = page.viewportSize()!;
    expect(width).toBeLessThanOrEqual(viewport.width);
    const scrolls = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(scrolls).toBe(false);
  });
});
