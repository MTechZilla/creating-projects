import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { getTasks } from "./services";
import { Tasks } from "./Tasks";

vi.mock("./services");

it("shows the loaded tasks", async () => {
    vi.mocked(getTasks).mockResolvedValue([{ id: "1", title: "Fix lamp" }]);
    renderWithProviders(await Tasks());
    expect(screen.getByText("Fix lamp")).toBeInTheDocument();
});
