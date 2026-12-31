import preview from "../../../../../.storybook/preview";
import { TaskList } from "./TaskList";

const meta = preview.meta({
    title: "features/Tasks/TaskList",
    component: TaskList,
    tags: ["autodocs"],
    args: { onRetry: () => undefined },
});

export const Default = meta.story({
    args: {
        tasks: [
            { id: "1", title: "Order towels" },
            { id: "2", title: "Fix the lamp in room 12" },
        ],
    },
});

export const Loading = meta.story();

export const Empty = meta.story({ args: { tasks: [] } });

export const LoadFailed = meta.story({ args: { hasError: true } });

export const RefreshFailed = meta.story({
    args: { tasks: [{ id: "1", title: "Order towels" }], hasError: true },
});
