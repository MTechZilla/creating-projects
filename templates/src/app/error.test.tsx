import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import ErrorPage from "./error";

it("logs the error and lets the user try again", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("offline");
    const retry = vi.fn();
    renderWithProviders(<ErrorPage error={error} retry={retry} />);

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(log).toHaveBeenCalledWith(error);
    log.mockRestore();
});
