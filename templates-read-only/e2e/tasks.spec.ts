import { expect, test } from "@playwright/test";
import { expectAccessible } from "./a11y";

test("home page links to the example, which lists the tasks", async ({
    page,
}) => {
    await page.goto("/");
    await page.getByRole("link", { name: "See the example" }).click();
    await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
    await expect(page.getByText("Order towels")).toBeVisible();
    await expectAccessible(page);
});
