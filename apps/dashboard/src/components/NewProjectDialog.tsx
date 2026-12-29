"use client";

import { useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useApiRequest } from "@/hooks/useApiRequest";
import { useZodForm } from "@/hooks/useZodForm";
import { PROJECT_NAME_MAX } from "@/lib/validation/limits";
import { createProjectSchema } from "@/lib/validation/project";

type NewProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Opened from the project switcher; after creating, you land in the new project */
export const NewProjectDialog: FC<NewProjectDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState,
    assignServerErrors,
  } = useZodForm(createProjectSchema, {
    defaultValues: { name: "" },
  });
  const { errors } = formState;
  const { run, pending, error, clearErrors } = useApiRequest();

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setRedirecting(false);
      reset();
      clearErrors();
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const body = await run<{ project: { id: number } }>(
      "/api/projects",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      },
      "Failed to create project",
      assignServerErrors,
    );
    if (!body) return;

    setRedirecting(true);
    router.push(`/projects/${body.project.id}`);
    handleOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[85vh] w-full max-w-4xl flex-col gap-0 overflow-hidden border-border bg-card p-0">
        <DialogHeader className="shrink-0 border-b border-border px-10 py-6">
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            Give it a name — you can add experiments and API keys after.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-10 py-6">
            <FormField
              id="new-project-name"
              label="Project name"
              error={errors.name}
              counter={{ value: watch("name"), max: PROJECT_NAME_MAX }}
            >
              <Input
                {...register("name")}
                placeholder="e.g. Marketing Site"
                autoFocus
                className="mt-2"
              />
            </FormField>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="shrink-0 flex-row items-center justify-end gap-3 border-t border-border px-10 py-6">
            <Button type="submit" size="lg" loading={pending || redirecting}>
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
