import { expect, test } from "@playwright/test";
import { expectAccessible } from "./a11y";

test("home page opens", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectAccessible(page);
});

test("unknown pages return 404 and security headers are set", async ({
    page,
}) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response?.headers()["x-powered-by"]).toBeUndefined();
    await expect(
        page.getByRole("heading", { name: "Page not found" })
    ).toBeVisible();
    await expectAccessible(page);
});
