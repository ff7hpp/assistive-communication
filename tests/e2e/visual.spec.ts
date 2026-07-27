import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const outputDirectory = path.resolve("output/playwright");

const publicScreens = [
  {
    name: "patient-setup",
    route: "/patient/setup",
    viewport: { width: 800, height: 1280 },
  },
  {
    name: "caregiver-login",
    route: "/caregiver/login",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "caregiver-register",
    route: "/caregiver/register",
    viewport: { width: 412, height: 915 },
  },
] as const;

test.beforeAll(async () => {
  await mkdir(outputDirectory, { recursive: true });
});

for (const screen of publicScreens) {
  test(`capture ${screen.name}`, async ({ page }) => {
    await page.setViewportSize(screen.viewport);
    await page.goto(screen.route);
    await expect(page.locator("body")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.join(outputDirectory, `${screen.name}.png`),
      fullPage: false,
    });
  });
}
