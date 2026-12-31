import { connection } from "next/server";
import {
    newTaskSchema,
    type Task,
} from "@/features/Tasks/schemas/task.schema";

// shortcut: tasks live in memory and vanish on restart, replace with the real API or database.
const tasks: Task[] = [];

export async function GET() {
    await connection();
    return Response.json(tasks);
}

export async function POST(request: Request) {
    const body: unknown = await request.json().catch(() => null);
    const result = newTaskSchema.safeParse(body);
    if (!result.success) {
        return Response.json({ message: "Invalid task" }, { status: 400 });
    }

    const task: Task = { id: crypto.randomUUID(), title: result.data.title };
    tasks.push(task);
    return Response.json(task, { status: 201 });
}
