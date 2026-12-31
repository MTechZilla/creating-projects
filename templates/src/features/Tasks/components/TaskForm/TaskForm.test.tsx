import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { TaskForm } from "./TaskForm";

it("shows an error and does not submit an empty name", async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<TaskForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText("Task name"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Add task" }));

    expect(await screen.findByText("Enter a task name")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
});
