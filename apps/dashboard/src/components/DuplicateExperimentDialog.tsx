'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { duplicateExperimentSchema } from '@/lib/validation/experiment';

export function DuplicateExperimentDialog({
  projectId,
  experimentId,
  experimentKey,
  experimentName,
  open,
  onOpenChange,
}: {
  projectId: string;
  experimentId: string;
  experimentKey: string;
  experimentName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { register, handleSubmit, reset, formState, assignServerErrors } = useZodForm(duplicateExperimentSchema, {
    defaultValues: { key: `${experimentKey}-copy`, name: `Copy of ${experimentName}` },
  });
  const { errors } = formState;
  const { run, pending, error, clearErrors } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      `/api/projects/${projectId}/experiments/${experimentId}/duplicate`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to duplicate experiment',
      assignServerErrors
    );
    if (!body) return;

    handleOpenChange(false);
    router.refresh();
  });

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      reset(); // back to the pre-filled values for next time
      clearErrors();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex w-full max-w-lg flex-col gap-0 overflow-hidden border-border bg-card p-0">
        <DialogHeader className="border-b border-border px-6 py-5">
          <DialogTitle className="text-xl">Duplicate experiment</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <div className="space-y-6 px-6 py-5">
            <FormField id="duplicate-name" label="Name" error={errors.name}>
              <Input {...register('name')} className="mt-2" />
            </FormField>
            <FormField
              id="duplicate-key"
              label="Key"
              error={errors.key}
              help="Used by the SDK. Must be unique in this project."
            >
              <Input {...register('key')} autoFocus className="mt-2 font-mono" />
            </FormField>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="flex-row justify-end border-t border-border px-6 py-4">
            <Button type="submit" loading={pending}>
              Duplicate
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}