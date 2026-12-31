import { z } from "zod";

export const taskSchema = z.object({
    id: z.string(),
    title: z.string(),
});

export const newTaskSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Enter a task name")
        .max(100, "Use 100 characters or fewer"),
});

export type Task = z.infer<typeof taskSchema>;
export type NewTask = z.infer<typeof newTaskSchema>;
