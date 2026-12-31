import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { TaskList } from "./TaskList";

describe("TaskList", () => {
    it("shows a loading state", () => {
        renderWithProviders(<TaskList onRetry={vi.fn()} />);
        expect(
            screen.getByRole("status", { name: "Loading tasks" })
        ).toBeInTheDocument();
    });

    it("lets the user retry after an error", async () => {
        const onRetry = vi.fn();
        renderWithProviders(<TaskList hasError onRetry={onRetry} />);
        await userEvent.click(
            screen.getByRole("button", { name: "Try again" })
        );
        expect(onRetry).toHaveBeenCalledOnce();
    });

    it("keeps loaded tasks on screen when a refresh fails", () => {
        const tasks = [{ id: "1", title: "Order towels" }];
        renderWithProviders(
            <TaskList tasks={tasks} hasError onRetry={vi.fn()} />
        );
        expect(screen.getByText("Order towels")).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Could not refresh the list"
        );
    });
});
