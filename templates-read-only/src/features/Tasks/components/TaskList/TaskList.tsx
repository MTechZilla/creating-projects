import type { Task } from "../../schemas/task.schema";

export function TaskList({ tasks }: { tasks: Task[] }) {
    if (tasks.length === 0)
        return <p className="text-muted-foreground">No tasks yet</p>;

    return (
        <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
                <li
                    key={task.id}
                    className="rounded-lg border p-3 wrap-anywhere"
                >
                    {task.title}
                </li>
            ))}
        </ul>
    );
}
