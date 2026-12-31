import { taskSchema, type NewTask, type Task } from "../schemas/task.schema";

export async function getTasks(): Promise<Task[]> {
    const response = await fetch("/api/tasks");
    if (!response.ok) throw new Error("Could not load tasks");
    return taskSchema.array().parse(await response.json());
}

export async function createTask(task: NewTask): Promise<Task> {
    const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
    });
    if (!response.ok) throw new Error("Could not add the task");
    return taskSchema.parse(await response.json());
}
