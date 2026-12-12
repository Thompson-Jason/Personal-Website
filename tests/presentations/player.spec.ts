import { expect, test, type Page } from "@playwright/test";

// The talk that `npm run presentation:new -- "Test Fixture"` creates.
const url = "/presentations/test-fixture";

async function open(page: Page) {
  await page.goto(url);
  await expect(page.getByRole("progressbar")).toBeVisible();
}

async function launch(page: Page, label = "Open presenter view") {
  const [audience] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("button", { name: label }).click(),
  ]);
  await expect(page.getByText("Audience connected")).toBeVisible();
  await expect(audience.getByRole("main", { name: "Audience display" })).toBeVisible();
  return audience;
}

test("the gallery opens a talk and the toolbar returns to it", async ({ page }) => {
  await page.goto("/presentations");
  const talk = page.getByRole("article").filter({ hasText: "Test Fixture" });
  await talk.getByText("Open slides").click();
  await expect(page).toHaveURL(url);
  await expect(page.locator(".talk-player")).toHaveAttribute("data-theme", "classic");
  await page.getByTitle("All presentations").click();
  await expect(page.getByRole("heading", { name: "Presentations" })).toBeVisible();
});

test("navigation, reveals, notes, overview and direct links", async ({ page }) => {
  await open(page);
  const progress = page.getByRole("progressbar");
  await expect(page.getByRole("button", { name: "Previous slide" })).toBeDisabled();
  await page.keyboard.press("n");
  await expect(page.getByRole("complementary")).toContainText("Introduce yourself");
  await page.keyboard.press("n");

  await page.keyboard.press("ArrowRight");
  await expect(page.locator("main .rows")).toBeHidden();
  await page.keyboard.press("Space");
  await expect(page.locator("main .rows")).toBeVisible();
  await page.keyboard.press("Space");
  await expect(progress).toHaveAttribute("aria-valuenow", "3");
  await expect(page.getByRole("button", { name: "Next slide" })).toBeDisabled();

  await page.keyboard.press("g");
  const overview = page.getByRole("dialog");
  await expect(overview.locator(".tile")).toHaveCount(3);
  await overview.getByRole("button", { name: /Where would you start/ }).click();
  await expect(page).toHaveURL(url + "#2");
  await page.reload();
  await expect(progress).toHaveAttribute("aria-valuenow", "2");
});

test("enters and exits fullscreen", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Enter fullscreen" }).click();
  await expect(page.getByRole("button", { name: "Exit fullscreen" })).toBeVisible();
  await page.keyboard.press("f");
  await expect(page.getByRole("button", { name: "Enter fullscreen" })).toBeVisible();
});

test("the audience window follows the presenter without showing controls", async ({ page }) => {
  await open(page);
  const audience = await launch(page);
  // Visible only: `next dev` leaves a hidden dev-overlay button in the DOM.
  await expect(
    audience.locator("header,footer,dialog,aside,button,.lecture-timer").filter({ visible: true }),
  ).toHaveCount(0);

  await page.keyboard.press("ArrowRight");
  await expect(audience.locator("main h2")).toHaveText("Where would you start?");
  await expect(audience.locator("main .rows")).toBeHidden();
  await audience.keyboard.press("ArrowRight");
  await expect(page.locator("main .rows")).toBeVisible();
  await expect(audience.locator("main .rows")).toBeVisible();

  await audience.close();
  const replacement = await launch(page, "Reopen audience window");
  await expect(replacement.locator("main h2")).toHaveText("Where would you start?");
  await page.getByRole("button", { name: "End presentation" }).click();
  await expect.poll(() => replacement.isClosed()).toBe(true);
});

test("timer starts on demand, pauses, continues and resets", async ({ page }) => {
  await page.clock.install();
  await open(page);
  await launch(page);
  const timer = page.getByRole("region", { name: "Lecture timer" });
  await expect(timer).toContainText("05:00");
  await timer.getByText("Start").click();
  await page.clock.fastForward(61000);
  await expect(timer).toContainText("03:59");
  await timer.getByText("Pause").click();
  await page.clock.fastForward(30000);
  await expect(timer).toContainText("01:01");
  await timer.getByText("Resume").click();
  await page.clock.fastForward(300000);
  await expect(timer).toContainText("Over time");
  await timer.getByRole("button", { name: "Reset timer" }).click();
  await expect(timer).toContainText("05:00");
});

test("blocking pop-ups leaves the normal slides usable", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.keyboard.press("p");
  await expect(page.locator(".talk-player").getByRole("alert")).toContainText("Allow pop-ups");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
});
