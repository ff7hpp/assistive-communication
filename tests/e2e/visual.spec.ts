import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const outputDirectory = path.resolve("output/playwright");

const publicScreens = [
  {
    name: "caregiver-login-phone-small",
    route: "/caregiver/login",
    viewport: { width: 360, height: 800 },
  },
  {
    name: "caregiver-register-phone",
    route: "/caregiver/register",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "patient-setup-tablet",
    route: "/patient/setup",
    viewport: { width: 800, height: 1280 },
  },
  {
    name: "welcome-landscape",
    route: "/",
    viewport: { width: 1280, height: 800 },
  },
  {
    name: "welcome-desktop",
    route: "/",
    viewport: { width: 1440, height: 900 },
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
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.join(outputDirectory, `${screen.name}.png`),
      fullPage: false,
    });
  });
}
