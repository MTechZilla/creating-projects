import { expect, test } from "@playwright/test";
import { expectAccessible } from "./a11y";

test("home page links to the example", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "See the example" }).click();
    await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
});

test("a new task shows in the list and survives a reload", async ({
    page,
}, testInfo) => {
    const title = `Order towels ${testInfo.project.name} ${Date.now()}`;
    await page.goto("/tasks");
    await page.getByLabel("Task name").fill(title);
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByText(title)).toBeVisible();
    await expect(page.getByLabel("Task name")).toHaveValue("");
    await page.reload();
    await expect(page.getByText(title)).toBeVisible();
    await expectAccessible(page);
});

test("an empty task name is rejected", async ({ page, request }) => {
    await page.goto("/tasks");
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByText("Enter a task name")).toBeVisible();
    await expectAccessible(page);

    const response = await request.post("/api/tasks", { data: { title: "" } });
    expect(response.status()).toBe(400);
});

test("a failed save shows an error and keeps the text", async ({
    page,
}, testInfo) => {
    await page.route("**/api/tasks", (route) =>
        route.request().method() === "POST"
            ? route.fulfill({ status: 500 })
            : route.continue()
    );
    await page.goto("/tasks");
    await page.getByLabel("Task name").fill("Fix lamp");
    await page.getByRole("button", { name: "Add task" }).click();

    await expect(page.getByText("Could not add the task")).toBeVisible();
    await expect(page.getByLabel("Task name")).toHaveValue("Fix lamp");
    await expectAccessible(page);
    await page.screenshot({ path: testInfo.outputPath("save-failed.png") });
});
