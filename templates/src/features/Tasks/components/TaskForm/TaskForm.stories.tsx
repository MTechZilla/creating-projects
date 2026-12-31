import preview from "../../../../../.storybook/preview";
import { TaskForm } from "./TaskForm";

const meta = preview.meta({
    title: "features/Tasks/TaskForm",
    component: TaskForm,
    tags: ["autodocs"],
    args: { onSubmit: async () => undefined },
});

export const Default = meta.story();

export const SaveFailed = meta.story({ args: { hasError: true } });
