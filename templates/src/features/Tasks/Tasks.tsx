"use client";

import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { useCreateTask } from "./hooks/useCreateTask";
import { useGetTasks } from "./hooks/useGetTasks";

export function Tasks() {
    const tasks = useGetTasks();
    const createTask = useCreateTask();

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
            <h1 className="text-2xl font-semibold">Tasks</h1>
            <TaskForm
                onSubmit={(task) => createTask.mutateAsync(task)}
                hasError={createTask.isError}
            />
            <TaskList
                tasks={tasks.data}
                hasError={tasks.isError}
                onRetry={() => tasks.refetch()}
            />
        </main>
    );
}
