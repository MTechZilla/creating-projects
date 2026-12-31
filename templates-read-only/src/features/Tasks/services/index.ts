import { taskSchema, type Task } from "../schemas/task.schema";

// shortcut: made-up data, replace with a request to the real API or database.
const sampleTasks: unknown = [
    { id: "1", title: "Order towels" },
    { id: "2", title: "Fix the lamp in room 12" },
];

export async function getTasks(): Promise<Task[]> {
    return taskSchema.array().parse(sampleTasks);
}
