import { expect, test } from "@playwright/test";

const publicRoutes = [
  "/",
  "/patient/setup",
  "/caregiver/login",
  "/caregiver/register",
] as const;

const protectedPatientRoutes = [
  "/patient",
  "/patient/pairing",
  "/patient/settings",
  "/patient/caregivers",
  "/patient/install",
] as const;

const protectedCaregiverRoutes = [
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

test("public authentication routes load without browser errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  for (const route of publicRoutes) {
    const response = await page.goto(route);
    expect(response?.ok(), `${route} should return a successful response`).toBeTruthy();
    await expect(page.locator("body")).not.toBeEmpty();
  }

  expect(errors).toEqual([]);
});

test("authentication forms cannot submit before hydration", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  for (const route of [
    "/patient/setup",
    "/caregiver/login",
    "/caregiver/register",
  ]) {
    await page.goto(route);
    expect(
      await page.locator("form input").evaluateAll((inputs) =>
        inputs.every((input) => (input as HTMLInputElement).disabled),
      ),
    ).toBe(true);
    await expect(page.locator('form button[type="submit"]')).toBeDisabled();
    expect(new URL(page.url()).search).toBe("");
  }

  await context.close();
});

test("signed-out users cannot open patient routes", async ({ page }) => {
  for (const route of protectedPatientRoutes) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/patient\/setup$/);
  }
});

test("signed-out users cannot open caregiver routes", async ({ page }) => {
  for (const route of protectedCaregiverRoutes) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/caregiver\/login$/);
  }
});

test("patient setup shows Arabic validation errors", async ({ page }) => {
  await page.goto("/patient/setup");
  await page.getByLabel("اسم المستخدم").fill("أ");
  await page.getByRole("button", { name: "بدء الاستخدام" }).click();

  await expect(
    page.getByText("يجب أن يتكون الاسم من حرفين على الأقل."),
  ).toBeVisible();
});

test("caregiver registration validates password confirmation", async ({
  page,
}) => {
  await page.goto("/caregiver/register");
  await page.getByLabel("الاسم الكامل").fill("أحمد عبدالله");
  await page.getByLabel("البريد الإلكتروني").fill("carer@example.com");
  await page.locator("#password").fill("secure-pass-123");
  await page.locator("#confirm-password").fill("different-pass");
  await page.getByRole("button", { name: /إنشاء حساب/ }).click();

  await expect(page.getByText("كلمتا المرور غير متطابقتين.")).toBeVisible();
});

test("caregiver login validates the email before Firebase", async ({ page }) => {
  await page.goto("/caregiver/login");
  await page.getByLabel("البريد الإلكتروني").fill("invalid");
  await page.locator("#password").fill("secure-pass-123");
  await page.getByRole("button", { name: /تسجيل الدخول/ }).click();

  await expect(page.getByText("أدخل بريداً إلكترونياً صحيحاً.")).toBeVisible();
});
