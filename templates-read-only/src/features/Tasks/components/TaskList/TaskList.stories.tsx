import preview from "../../../../../.storybook/preview";
import { TaskList } from "./TaskList";

const meta = preview.meta({
    title: "features/Tasks/TaskList",
    component: TaskList,
    tags: ["autodocs"],
    args: { tasks: [{ id: "1", title: "Order towels" }] },
});

export const Default = meta.story();

export const Empty = meta.story({ args: { tasks: [] } });
