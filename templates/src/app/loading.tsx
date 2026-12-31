import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <main
            role="status"
            aria-label="Loading"
            className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 p-6"
        >
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-24 w-full" />
        </main>
    );
}
