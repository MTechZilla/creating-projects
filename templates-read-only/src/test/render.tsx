import { render } from "@testing-library/react";
import type { ReactElement } from "react";

/** Wrap `ui` here when the app gets a provider, so every test has it. */
export function renderWithProviders(ui: ReactElement) {
    return render(ui);
}
