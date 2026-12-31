import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTask } from "../services";
import { tasksQueryKey } from "./useGetTasks";

export function useCreateTask() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createTask,
        // Not returned: the form would otherwise wait for the list to reload.
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: tasksQueryKey });
        },
    });
}
