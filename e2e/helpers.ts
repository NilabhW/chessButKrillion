import { expect, type Page } from "@playwright/test";

export const square = (page: Page, id: string) => page.locator(`[data-square="${id}"]`);

export const pieceOn = (page: Page, id: string, piece: string) =>
  square(page, id).locator(`[data-piece="${piece}"]`);

/** Collects console errors and warnings (hydration mismatches show up here). */
export function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") problems.push(msg.text());
  });
  page.on("pageerror", (err) => problems.push(err.message));
  return problems;
}

export async function clickMove(page: Page, from: string, to: string) {
  await square(page, from).click();
  await square(page, to).click();
}

/** Real pointer drag, in small steps so the drag sensor activates. */
export async function dragMove(page: Page, from: string, to: string) {
  const a = await square(page, from).boundingBox();
  const b = await square(page, to).boundingBox();
  if (!a || !b) throw new Error("square not visible");
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
  await page.mouse.up();
}

export async function expectAllPieceImagesLoaded(page: Page) {
  // Images may still be downloading (cold dev server), so poll until settled.
  await expect
    .poll(
      () =>
        page.locator("[data-piece] img").evaluateAll((imgs) =>
          (imgs as HTMLImageElement[]).filter((i) => !i.complete || i.naturalWidth === 0).length,
        ),
      { message: "piece images that failed to load", timeout: 10_000 },
    )
    .toBe(0);
}
