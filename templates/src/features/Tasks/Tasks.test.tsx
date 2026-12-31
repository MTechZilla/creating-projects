import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { createTask, getTasks } from "./services";
import { Tasks } from "./Tasks";

vi.mock("./services");

describe("Tasks", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("adds a task, clears the form and reloads the list", async () => {
        const task = { id: "1", title: "Order towels" };
        vi.mocked(getTasks).mockResolvedValueOnce([]).mockResolvedValue([task]);
        vi.mocked(createTask).mockResolvedValue(task);
        renderWithProviders(<Tasks />);
        expect(await screen.findByText("No tasks yet")).toBeInTheDocument();

        await userEvent.type(screen.getByLabelText("Task name"), task.title);
        await userEvent.click(screen.getByRole("button", { name: "Add task" }));

        expect(await screen.findByText(task.title)).toBeInTheDocument();
        expect(screen.getByLabelText("Task name")).toHaveValue("");
    });

    it("clears the form without waiting for the list to reload", async () => {
        const task = { id: "1", title: "Order towels" };
        vi.mocked(getTasks)
            .mockResolvedValueOnce([])
            .mockReturnValue(new Promise(() => {}));
        vi.mocked(createTask).mockResolvedValue(task);
        renderWithProviders(<Tasks />);
        await screen.findByText("No tasks yet");

        await userEvent.type(screen.getByLabelText("Task name"), task.title);
        await userEvent.click(screen.getByRole("button", { name: "Add task" }));

        await waitFor(() =>
            expect(screen.getByLabelText("Task name")).toHaveValue("")
        );
        expect(screen.getByRole("button", { name: "Add task" })).toBeEnabled();
    });

    it("keeps the typed text when saving fails", async () => {
        vi.mocked(getTasks).mockResolvedValue([]);
        vi.mocked(createTask).mockRejectedValue(new Error("offline"));
        renderWithProviders(<Tasks />);

        await userEvent.type(screen.getByLabelText("Task name"), "Fix lamp");
        await userEvent.click(screen.getByRole("button", { name: "Add task" }));

        expect(
            await screen.findByText("Could not add the task. Try again.")
        ).toBeInTheDocument();
        expect(screen.getByLabelText("Task name")).toHaveValue("Fix lamp");
    });
});
