'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { createEnvironmentSchema } from '@/lib/validation/environment';
import { ENVIRONMENT_NAME_MAX } from '@/lib/validation/limits';

export function CreateEnvironmentForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, watch, formState, assignServerErrors } = useZodForm(createEnvironmentSchema, {
    defaultValues: { name: '' },
  });
  const { errors } = formState;
  const { run, pending, error, clearErrors } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      `/api/projects/${projectId}/environments`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to create environment',
      assignServerErrors
    );
    if (!body) return;

    handleOpenChange(false);
    router.refresh();
  });

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      reset();
      clearErrors();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button">New environment</Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] w-full max-w-lg flex-col gap-0 overflow-hidden border-border bg-card p-0">
        <DialogHeader className="shrink-0 border-b border-border px-6 py-5">
          <DialogTitle className="text-xl">New environment</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <FormField
              id="new-environment-name"
              label="Name"
              error={errors.name}
              counter={{ value: watch('name'), max: ENVIRONMENT_NAME_MAX }}
              help="For example staging or production. An API key is created automatically."
            >
              <Input {...register('name')} placeholder="e.g. staging" autoFocus className="mt-2" />
            </FormField>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="shrink-0 flex-row items-center justify-end gap-3 border-t border-border px-6 py-4">
            <Button type="submit" loading={pending}>
              Create environment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}