import preview from "../../.storybook/preview";
import ErrorPage from "./error";

const meta = preview.meta({
    title: "app/ErrorPage",
    component: ErrorPage,
    tags: ["autodocs"],
    args: { error: new Error("Example"), retry: () => undefined },
});

export const Default = meta.story();
