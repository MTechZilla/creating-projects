import { TaskList } from "./components/TaskList";
import { getTasks } from "./services";

// Reads its data on the server. app/loading.tsx and app/error.tsx cover waiting and failure.
export async function Tasks() {
    const tasks = await getTasks();

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
            <h1 className="text-2xl font-semibold">Tasks</h1>
            <p className="text-muted-foreground">Example data</p>
            <TaskList tasks={tasks} />
        </main>
    );
}
