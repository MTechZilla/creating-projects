import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Task } from "../../schemas/task.schema";

type TaskListProps = {
    /** Undefined while loading */
    tasks?: Task[];
    hasError?: boolean;
    onRetry: () => void;
};

export function TaskList({ tasks, hasError = false, onRetry }: TaskListProps) {
    const error = hasError && (
        <div role="alert" className="flex flex-col items-start gap-3">
            <p>
                {tasks
                    ? "Could not refresh the list. It may be out of date."
                    : "Could not load tasks."}
            </p>
            <Button variant="outline" onClick={onRetry}>
                Try again
            </Button>
        </div>
    );

    if (!tasks) {
        return (
            error || (
                <div
                    role="status"
                    aria-label="Loading tasks"
                    className="flex flex-col gap-2"
                >
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            )
        );
    }

    return (
        <>
            {error}
            {tasks.length === 0 ? (
                <p className="text-muted-foreground">No tasks yet</p>
            ) : (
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
            )}
        </>
    );
}
