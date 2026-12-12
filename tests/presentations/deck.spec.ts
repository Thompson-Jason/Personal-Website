import { expect, test } from "@playwright/test";

const url = "/presentations/system-design";

test("slide navigation, slide boundaries and direct links", async ({ page }) => {
  const artwork = page.waitForResponse("**/presentations/minimalist.svg");
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.getByRole("heading", { name: /From Code/ })).toBeVisible();
  expect((await artwork).ok()).toBe(true);
  await expect(page.locator(".cover")).toBeVisible();
  const next = page.getByRole("button", { name: "Next slide" });
  const prev = page.getByRole("button", { name: "Previous slide" });
  const progress = page.getByRole("progressbar");
  await expect(prev).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await next.click();
  await expect(page.locator("main h2")).toHaveText("Jason Thompson");
  await expect(page.locator(".alma")).toHaveText("Longwood University · Class of 2021");
  await expect(page.locator(".career li")).toHaveText([
    /\[24\]7\.ai\s*Software Engineer\s*Java$/,
    /Tyler Technologies\s*Application Engineer\s*Java & JavaScript/,
    /Capital One\s*Senior Software Engineer\s*TypeScript & C#/,
  ]);
  await page.keyboard.press("n");
  await expect(page.getByRole("complementary")).toContainText(/\[24\]7\.ai.*Tyler Technologies.*Capital One/);
  await page.keyboard.press("n");
  await page.keyboard.press("ArrowRight");
  await expect(progress).toHaveAttribute("aria-valuenow", "3");
  await prev.click();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(url + "#3");
  await page.reload();
  await expect(page.locator("main")).toContainText("fictional university");
  await expect(page.locator("main h2")).toHaveText("Where would you start?");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("main h2")).toHaveText("Jason Thompson");
  await page.goto(url + "#25");
  await expect(next).toBeDisabled();
  await page.keyboard.press("Space");
  await expect(progress).toHaveAttribute("aria-valuenow", "25");
});

test("grid jumps, notes follow the lecture and the race can be replayed", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  await page.keyboard.press("n");
  const notes = page.getByRole("complementary");
  await expect(notes).toContainText("Registration opens");
  await page.keyboard.press("g");
  const overview = page.getByRole("dialog");
  await expect(overview.locator(".tile")).toHaveCount(25);
  await overview.getByRole("button", { name: /Two students/ }).click();
  await expect(overview).not.toBeVisible();
  await expect(notes).toContainText("Maya");
  await page.keyboard.press("n");
  await expect(notes).not.toBeVisible();
  for (const name of ["Read seats", "Enroll Maya", "Enroll Leo"]) {
    await page.getByRole("button", { name }).click();
  }
  await expect(page.getByText("Enrolled", { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Run again" }).click();
  await expect(page.getByText("Ready", { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Slide overview" }).click();
  await expect(overview.locator('[aria-current="step"]')).toContainText("One seat");
  await page.keyboard.press("Escape");
  await expect(overview).not.toBeVisible();
  await page.keyboard.press("g");
  await page.keyboard.press("g");
  await expect(overview).not.toBeVisible();
});

test("phone gestures and notes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  const main = page.locator("main");
  for (const [event, clientX] of [
    ["touchstart", 300],
    ["touchend", 60],
  ] as const) {
    const touches = [{ identifier: 1, clientX, clientY: 200 }];
    await main.dispatchEvent(event, {
      touches: event === "touchstart" ? touches : [],
      changedTouches: touches,
    });
  }
  await expect(main.locator("h2")).toHaveText("Jason Thompson");
  await page.getByRole("button", { name: "Presenter notes" }).click();
  await expect(page.getByRole("complementary")).toBeInViewport();
  await page.getByRole("button", { name: "Close notes" }).click();
  await page.getByRole("button", { name: "Slide overview" }).click();
  await page.getByRole("button", { name: /Questions/ }).click();
  await expect(main.locator("h1")).toHaveText("Questions?");
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1440, 900],
]) {
  test(`all slides stay inside the stage at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (let advance = 1; advance <= 28; advance++) {
      // Slide 7 takes one extra advance to reveal, and slide 15 takes two.
      const i = advance - [7, 16, 17].filter((extra) => advance > extra).length;
      await expect(page.locator(".counter b")).toHaveText(String(i).padStart(2, "0"));
      const clipped = await page.locator("main").evaluate((root) => {
        const bounds = root.getBoundingClientRect();
        const parts = root.querySelectorAll<HTMLElement>(
          "h1, h2, h3, p, pre, table, .panel, .action, .eyebrow, .equation",
        );
        return Array.from(parts)
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.left < bounds.left - 1 ||
              r.right > bounds.right + 1 ||
              r.top < bounds.top - 1 ||
              r.bottom > bounds.bottom + 1 ||
              el.scrollWidth > el.clientWidth + 1
            );
          })
          .map((el) => el.innerText);
      });
      expect(clipped, `Slide ${i}`).toEqual([]);
      await page.keyboard.press("ArrowRight");
    }
  });
}

test("enters and exits fullscreen", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("button", { name: "Enter fullscreen" }).click();
  await expect(page.getByRole("button", { name: "Exit fullscreen" })).toBeVisible();
  await page.keyboard.press("f");
  await expect(page.getByRole("button", { name: "Enter fullscreen" })).toBeVisible();
});

test("the architecture grows as requirements change", async ({ page }) => {
  const scaled = ["Browser", "Load balancer", "App server", "App server", "App server", "Database"];
  const cached = ["Catalog cache", "Browser", "Load balancer", "App servers", "Database"];
  const complete = [...cached, "Publisher", "Email queue", "Email worker"];
  for (const [slide, labels] of [
    [11, ["Browser", "App server", "Database"]],
    [16, scaled],
    [17, cached],
    [18, complete],
    [23, complete],
  ] as const) {
    await page.goto(url + "#" + slide);
    await expect(page.locator("main .map-node span")).toHaveText([...labels]);
  }
});

test("the gallery opens one author-selected theme and the deck title returns to the gallery", async ({
  page,
}) => {
  await page.goto("/presentations");
  const talk = page.getByRole("article").filter({ hasText: "From Code to Systems" });
  await expect(talk.getByRole("link")).toHaveCount(1);
  await expect(talk.locator("img")).toHaveAttribute("src", "/presentations/minimalist.svg");
  await talk.getByText("Open slides").click();
  await expect(page).toHaveURL(url);
  await expect(page.locator(".talk-player")).toHaveAttribute("data-theme", "minimalist");
  await page.getByTitle("All presentations").click();
  await expect(page.getByRole("heading", { name: "Presentations" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Talks" })).toBeVisible();
});
