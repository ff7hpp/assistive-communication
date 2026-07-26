import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

const outputDirectory = path.resolve("output/playwright");

const screens = [
  {
    name: "patient-home-landscape",
    route: "/patient",
    viewport: { width: 1280, height: 800 },
  },
  {
    name: "patient-home-portrait",
    route: "/patient",
    viewport: { width: 800, height: 1280 },
  },
  {
    name: "patient-sending",
    route: "/patient?preview=sending",
    viewport: { width: 800, height: 1280 },
  },
  {
    name: "patient-success",
    route: "/patient?preview=success",
    viewport: { width: 800, height: 1280 },
  },
  {
    name: "patient-failure",
    route: "/patient?preview=failure",
    viewport: { width: 1280, height: 800 },
  },
  {
    name: "patient-offline",
    route: "/patient?preview=offline",
    viewport: { width: 1280, height: 800 },
  },
  {
    name: "patient-pairing",
    route: "/patient/pairing",
    viewport: { width: 1280, height: 800 },
  },
  {
    name: "caregiver-login",
    route: "/caregiver/login",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "caregiver-dashboard-mobile",
    route: "/caregiver/dashboard",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "caregiver-dashboard-desktop",
    route: "/caregiver/dashboard",
    viewport: { width: 1440, height: 900 },
  },
  {
    name: "caregiver-pairing",
    route: "/caregiver/pair",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "caregiver-requests-inbox",
    route: "/caregiver/requests",
    viewport: { width: 412, height: 915 },
  },
  {
    name: "caregiver-request-details",
    route: "/caregiver/requests/req-water",
    viewport: { width: 412, height: 915 },
  },
] as const;

test.beforeAll(async () => {
  await mkdir(outputDirectory, { recursive: true });
});

for (const screen of screens) {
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
