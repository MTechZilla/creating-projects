import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { newTaskSchema, type NewTask } from "../../schemas/task.schema";

type TaskFormProps = {
    onSubmit: (task: NewTask) => Promise<unknown>;
    hasError?: boolean;
};

export function TaskForm({ onSubmit, hasError = false }: TaskFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<NewTask>({
        resolver: zodResolver(newTaskSchema),
        defaultValues: { title: "" },
    });

    const submit = handleSubmit(async (task) => {
        try {
            await onSubmit(task);
            reset();
        } catch {
            // The parent shows the error through hasError; the typed text stays.
        }
    });

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
            <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="title">Task name</FieldLabel>
                <Input
                    id="title"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? "title-error" : undefined}
                    {...register("title")}
                />
                <FieldError id="title-error" errors={[errors.title]} />
            </Field>
            {hasError && (
                <p role="alert" className="text-sm text-destructive">
                    Could not add the task. Try again.
                </p>
            )}
            <Button type="submit" disabled={isSubmitting} className="self-start">
                {isSubmitting ? "Adding…" : "Add task"}
            </Button>
        </form>
    );
}
