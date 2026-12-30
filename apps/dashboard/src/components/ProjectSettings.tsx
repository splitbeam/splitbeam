'use client';

import { useRouter } from 'next/navigation';
import { useState, type FC, type ReactNode } from 'react';
import { DeleteProjectDialog } from '@/components/DeleteProjectDialog';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { PROJECT_NAME_MAX } from '@/lib/validation/limits';
import { createProjectSchema } from '@/lib/validation/project';

type ProjectSettingsProps = { projectId: string; projectName: string; isAdmin: boolean };

const ADMIN_ONLY = 'Only admins can change project settings.';

/** For members who aren't admins: the control stays visible but disabled, with the reason on hover */
const AdminOnly: FC<{ isAdmin: boolean; children: ReactNode }> = ({ isAdmin, children }) =>
  isAdmin ? (
    <>{children}</>
  ) : (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* A disabled button sends no mouse events, so the tooltip sits on this span */}
        <span tabIndex={0} className="inline-flex cursor-not-allowed rounded-md">
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>{ADMIN_ONLY}</TooltipContent>
    </Tooltip>
  );

export const ProjectSettings: FC<ProjectSettingsProps> = ({ projectId, projectName, isAdmin }) => {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { register, handleSubmit, reset, watch, formState, assignServerErrors } = useZodForm(createProjectSchema, {
    defaultValues: { name: projectName },
  });
  const { errors, isDirty } = formState;
  const { run, pending, error } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      `/api/projects/${projectId}`,
      { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to rename project',
      assignServerErrors
    );
    if (!body) return;

    reset(values); // the saved name is the new starting point, so Save turns off again
    router.refresh(); // the sidebar switcher shows the new name
  });

  return (
    <div className="mt-6 max-w-[720px] space-y-6">
      <form onSubmit={onSubmit} noValidate className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold">General</h2>
        </div>

        <div className="space-y-6 px-6 py-5">
          <FormField
            id="project-name"
            label="Project name"
            error={errors.name}
            counter={{ value: watch('name'), max: PROJECT_NAME_MAX }}
          >
            <Input {...register('name')} disabled={!isAdmin} className="mt-2 max-w-[420px]" />
          </FormField>

          <div>
            <p className="mb-1.5 text-sm font-medium">Project ID</p>
            <code className="inline-flex rounded-md border border-border bg-input-background px-2.5 py-1 font-mono text-xs text-muted-foreground">
              {projectId}
            </code>
            <p className="mt-2 text-sm text-muted-foreground">Used in API URLs. It never changes.</p>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <div className="flex justify-end border-t border-border px-6 py-3.5">
          <AdminOnly isAdmin={isAdmin}>
            {/* Nothing to save until the name changes */}
            <Button type="submit" loading={pending} disabled={!isAdmin || !isDirty}>
              Save changes
            </Button>
          </AdminOnly>
        </div>
      </form>

      {/* GitHub-style danger zone: the normal card colour, with a solid red border instead of a red tint */}
      <section aria-labelledby="danger-zone" className="pt-2">
        <h2 id="danger-zone" className="mb-3 text-lg font-semibold">
          Danger zone
        </h2>
        <div className="rounded-lg border border-destructive-fill bg-card">
          <div className="flex items-center justify-between gap-6 px-6 py-[18px]">
            <div>
              <h3 className="text-base font-semibold">Delete this project</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Deletes {projectName} with all its experiments, goals, environments and recorded data. This can&apos;t
                be undone.
              </p>
            </div>
            <AdminOnly isAdmin={isAdmin}>
              <Button
                type="button"
                variant="outline"
                disabled={!isAdmin}
                onClick={() => setDeleteOpen(true)}
                // Neutral at rest, solid red on hover: the same as Delete in the ⋮ menus
                className="shrink-0 border-popover-border bg-popover text-destructive hover:border-destructive-fill hover:bg-destructive-fill hover:text-white"
              >
                Delete this project
              </Button>
            </AdminOnly>
          </div>
        </div>
      </section>

      <DeleteProjectDialog
        projectId={projectId}
        projectName={projectName}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        // /projects picks your next project, or shows "Create a project" if this was the last one
        redirectTo="/projects"
      />
    </div>
  );
};
