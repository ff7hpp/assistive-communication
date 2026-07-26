import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/patient/setup",
  "/patient",
  "/patient/pairing",
  "/patient/settings",
  "/patient/caregivers",
  "/caregiver/login",
  "/caregiver/register",
  "/caregiver/notifications",
  "/caregiver/dashboard",
  "/caregiver/pair",
  "/caregiver/patients",
  "/caregiver/patients/ahmed",
  "/caregiver/requests",
  "/caregiver/requests/req-water",
  "/caregiver/settings",
  "/caregiver/install",
] as const;

test("all primary routes load without browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok(), `${route} should return a successful response`).toBeTruthy();
    await expect(page.locator("body")).not.toBeEmpty();
  }

  expect(errors).toEqual([]);
});

test.describe("patient request interface", () => {
  test("landscape has six requests and no viewport scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/patient");

    await expect(page.locator(".patient-request-card")).toHaveCount(6);
    const dimensions = await page.evaluate(() => ({
      clientHeight: document.documentElement.clientHeight,
      scrollHeight: document.documentElement.scrollHeight,
    }));
    expect(dimensions.scrollHeight).toBeLessThanOrEqual(dimensions.clientHeight);
  });

  test("portrait has six requests and no viewport scroll", async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 1280 });
    await page.goto("/patient");

    await expect(page.locator(".patient-request-card")).toHaveCount(6);
    const dimensions = await page.evaluate(() => ({
      clientHeight: document.documentElement.clientHeight,
      scrollHeight: document.documentElement.scrollHeight,
    }));
    expect(dimensions.scrollHeight).toBeLessThanOrEqual(dimensions.clientHeight);
  });

  test("one tap moves through sending and success before returning home", async ({
    page,
  }) => {
    await page.goto("/patient");
    await page.getByRole("button", { name: "ماء: أريد ماء من فضلك" }).click();
    await expect(page.getByText("جارٍ إرسال الطلب...")).toBeVisible();
    await expect(page.getByText("تم إرسال طلبك")).toBeVisible({ timeout: 1500 });
    await expect(page.locator(".patient-request-card")).toHaveCount(6, {
      timeout: 7000,
    });
  });

  for (const state of ["sending", "success", "failure", "offline"]) {
    test(`development preview renders ${state}`, async ({ page }) => {
      await page.goto(`/patient?preview=${state}`);
      await expect(page.locator('[role="status"]')).toBeVisible();
    });
  }
});

test("caregiver shell changes between mobile navigation and desktop rail", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/caregiver/dashboard");
  await expect(page.locator(".mobile-bottom-nav")).toBeVisible();
  await expect(page.locator(".desktop-rail")).toBeHidden();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".desktop-rail")).toBeVisible();
  await expect(page.locator(".mobile-bottom-nav")).toBeHidden();
});

for (const state of ["loading", "empty", "error", "offline"]) {
  test(`caregiver request state ${state} renders`, async ({ page }) => {
    await page.goto(`/caregiver/requests?state=${state}`);
    await expect(page.locator('[role="status"]').first()).toBeVisible();
  });
}
