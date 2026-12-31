import { useQuery } from "@tanstack/react-query";
import { getTasks } from "../services";

export const tasksQueryKey = ["tasks"];

export function useGetTasks() {
    return useQuery({ queryKey: tasksQueryKey, queryFn: getTasks });
}
