import { test, expect, type Page } from "@playwright/test";

const url = "/presentations/system-design";

async function launch(page: Page, label = "Open presenter view") {
  const [audience] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("button", { name: label }).click(),
  ]);
  await expect(page.getByText("Audience connected")).toBeVisible();
  await expect(audience.getByRole("main", { name: "Audience display" })).toBeVisible();
  return audience;
}

test("both windows keep the selected theme even with a legacy theme link", async ({ page }) => {
  await page.goto(url + "?theme=editorial#19");
  const audience = await launch(page);
  for (const view of [page, audience]) {
    await expect(view.locator(".talk-player")).toHaveAttribute("data-theme", "minimalist");
  }
  await expect(page.locator(".next-preview")).toContainText("Two students");
  await expect(page.getByRole("complementary")).toContainText("Maya clicks Enroll");
  // This talk sets expandFollowUp, so the follow-up is already open.
  await expect(page.getByText(/A standby database/)).toBeVisible();
  await expect(audience.getByText(/A standby database/)).toHaveCount(0);
  await expect(audience.locator("main h2")).toHaveText("What if a component fails?");
  await audience.keyboard.press("n");
  await audience.keyboard.press("g");
  // Visible only: `next dev` leaves a hidden dev-overlay button in the DOM.
  await expect(
    audience.locator("header,footer,dialog,aside,button,.lecture-timer").filter({ visible: true }),
  ).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(audience.locator("main h2")).toHaveText("Two students. One seat.");
  await page.getByRole("button", { name: "Read seats" }).click();
  await expect(audience.getByText("Reads 1 seat")).toHaveCount(2);
  await audience.getByRole("button", { name: "Enroll Maya" }).click();
  await expect(page.locator("main")).toContainText("Saw 1 seat");
  await audience.reload();
  await expect(audience.locator("main")).toContainText("Saw 1 seat");
  await page.getByRole("button", { name: "Enroll Leo" }).click();
  await expect(audience.getByText("Enrolled", { exact: true })).toHaveCount(2);
  await audience.keyboard.press("Space");
  await expect(page.locator("main h2")).toHaveText("How do we protect the last seat?");
  await page.keyboard.press("g");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(audience.locator("dialog,aside")).toHaveCount(0);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Questions/ })
    .click();
  await expect(audience.locator("h1")).toHaveText("Questions?");
  await expect(page.getByText("Final slide")).toBeVisible();
  await audience.keyboard.press("f");
  await expect.poll(() => audience.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await page.getByRole("button", { name: "End presentation" }).click();
  await expect.poll(() => audience.isClosed()).toBe(true);
  await expect(page.getByRole("button", { name: "Open presenter view" })).toBeVisible();
});

test("timer starts on demand, survives navigation, pauses, continues and resets", async ({ page }) => {
  await page.clock.install();
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  await launch(page);
  const timer = page.getByRole("region", { name: "Lecture timer" });
  await expect(timer).toContainText("60:00");
  await timer.getByText("Start").click();
  await page.clock.fastForward(61000);
  await page.keyboard.press("ArrowRight");
  await expect(timer).toContainText("58:59");
  await timer.getByText("Pause").click();
  await page.clock.fastForward(30000);
  await expect(timer).toContainText("01:01");
  await timer.getByText("Resume").click();
  await page.clock.fastForward(3600000);
  await expect(timer).toContainText("Over time");
  await timer.getByRole("button", { name: "Reset timer" }).click();
  await expect(timer).toContainText("60:00");
  await expect(timer).toContainText("00:00");
});

test("a closed audience can reconnect and independent decks stay isolated", async ({ page, context }) => {
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  const audience = await launch(page);
  const other = await context.newPage();
  await other.goto(url + "#5");
  const second = await launch(other);
  await audience.close();
  await expect(page.getByText("Reopen audience window")).toBeVisible();
  await page.keyboard.press("Space");
  const replacement = await launch(page, "Reopen audience window");
  await expect(replacement.locator("main h2")).toHaveText("Jason Thompson");
  await expect(second.locator("main h2")).toHaveText("One request, two possible designs");
  await page.keyboard.press("p");
  await expect.poll(() => replacement.isClosed()).toBe(true);
  expect(second.isClosed()).toBe(false);
});

test("blocking pop-ups leaves the normal slides usable", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.keyboard.press("p");
  await expect(page.locator(".talk-player").getByRole("alert")).toContainText("Allow pop-ups");
  await page.getByRole("button", { name: "Dismiss" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("main h2")).toHaveText("Jason Thompson");
});

test("requirements reveal stays on slide 7 and syncs with the audience", async ({ page }) => {
  await page.goto(url + "#7");
  const audience = await launch(page);
  const positions = new Map<Page, unknown>();
  for (const view of [page, audience]) {
    await expect(view.locator("main h2")).toHaveText("Functional Requirements");
    await expect(view.locator("main .rows")).toBeHidden();
    positions.set(view, await view.locator("main .heading").boundingBox());
  }
  await page.getByRole("button", { name: "Next slide" }).click();
  for (const view of [page, audience]) {
    await expect(view.locator("main h2")).toHaveText("Functional Requirements");
    await expect(view.locator("main .rows")).toBeVisible();
    expect(await view.locator("main .heading").boundingBox()).toEqual(positions.get(view));
  }
  await page.keyboard.press("Space");
  await expect(audience.locator("main h2")).toHaveText("Non-Functional Requirements & Constraints");
  await page.keyboard.press("ArrowLeft");
  await expect(audience.locator("main .rows")).toBeHidden();
  await audience.keyboard.press("ArrowRight");
  await expect(page.locator("main .rows")).toBeVisible();
});

test("scaling choices appear one at a time in both windows", async ({ page }) => {
  await page.goto(url + "#15");
  const audience = await launch(page);
  for (const shown of [0, 1, 2]) {
    if (shown) await page.keyboard.press("ArrowRight");
    for (const view of [page, audience]) {
      await expect(view.locator("main h2")).toHaveText("One server falls behind");
      await expect(view.locator("main .feature:visible h3")).toHaveText(
        ["Vertical scaling", "Horizontal scaling"].slice(0, shown),
      );
    }
  }
  await page.keyboard.press("ArrowRight");
  await expect(audience.locator("main h2")).toHaveText("Add more servers");
});
