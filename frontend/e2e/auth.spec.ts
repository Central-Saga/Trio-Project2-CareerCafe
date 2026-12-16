import { test, expect } from "@playwright/test";

test.describe("Auth critical flow", () => {
  test("login page renders and handles invalid credentials with mocked API", async ({
    page,
  }) => {
    await page.route("**/sanctum/csrf-cookie", (route) =>
      route.fulfill({ status: 204 }),
    );
    await page.route("**/api/v1/login", (route) =>
      route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          message: "The email or password is incorrect.",
        }),
      }),
    );

    await page.goto("/login");
    await expect(page.getByLabel(/email or phone/i)).toBeVisible();
    await page.getByLabel(/email or phone/i).fill("wrong@example.com");
    await page.getByLabel(/password/i).fill("wrongpass");
    await page.getByRole("button", { name: /masuk/i }).click();

    await expect(page.getByText(/incorrect/i)).toBeVisible();
  });

  test("login succeeds and redirects mentee to home with mocked API", async ({
    page,
  }) => {
    await page.route("**/sanctum/csrf-cookie", (route) =>
      route.fulfill({ status: 204 }),
    );
    await page.route("**/api/v1/login", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Login successful.",
          data: {
            user: {
              id: 1,
              name: "Tri Oriawan",
              email: "trioriawan@example.com",
              role: "mentee",
              status: "active",
            },
          },
        }),
      }),
    );
    await page.route("**/api/v1/mentors*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [], meta: { total: 0 } }),
      }),
    );
    await page.route("**/api/v1/jobs*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [], meta: { total: 0 } }),
      }),
    );

    await page.goto("/login");
    await page.getByLabel(/email or phone/i).fill("trioriawan@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /masuk/i }).click();

    await expect(page).toHaveURL("/");
  });

  test("keyboard-only navigation works on login form", async ({ page }) => {
    await page.goto("/login");
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toBeVisible();
  });
});
