import type { Metadata } from "next";
import { Tasks } from "@/features/Tasks";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
    return <Tasks />;
}
