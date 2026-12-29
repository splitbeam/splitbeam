'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { createGoalSchema, goalKeyFromName } from '@/lib/validation/goal';
import { GOAL_KEY_MAX, GOAL_NAME_MAX } from '@/lib/validation/limits';

export function CreateGoalForm({
  projectId,
  open: openProp,
  onOpenChange,
}: {
  projectId: string;
  /** Pass open + onOpenChange to open it from elsewhere (the setup guide); then it renders no button of its own */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();
  const [ownOpen, setOwnOpen] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : ownOpen;
  const [keyEdited, setKeyEdited] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, formState, assignServerErrors } = useZodForm(createGoalSchema, {
    defaultValues: { name: '', key: '' },
  });
  const { errors, touchedFields } = formState;
  const { run, pending, error, clearErrors } = useApiRequest();

  function handleOpenChange(next: boolean) {
    if (controlled) onOpenChange?.(next);
    else setOwnOpen(next);
    if (!next) {
      reset();
      setKeyEdited(false);
      clearErrors();
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      `/api/projects/${projectId}/goals`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to create goal',
      assignServerErrors
    );
    if (!body) return;

    handleOpenChange(false);
    router.refresh();
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!controlled && (
        <DialogTrigger asChild>
          <Button type="button">New goal</Button>
        </DialogTrigger>
      )}
      <DialogContent className="flex max-h-[85vh] w-full max-w-4xl flex-col gap-0 overflow-hidden border-border bg-card p-0">
        <DialogHeader className="shrink-0 border-b border-border px-10 py-6">
          <DialogTitle>New goal</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-10 py-6">
            <FormField
              id="new-goal-name"
              label="Name"
              error={errors.name}
              counter={{ value: watch('name'), max: GOAL_NAME_MAX }}
            >
              <Input
                {...register('name', {
                  onChange: (e) => {
                    if (keyEdited) return; // stop following once the user edits the key
                    setValue('key', goalKeyFromName(e.target.value), { shouldValidate: Boolean(touchedFields.key) });
                  },
                })}
                placeholder="e.g. Purchase completed"
                autoFocus
                className="mt-2"
              />
            </FormField>
            <FormField
              id="new-goal-key"
              label="Key"
              error={errors.key}
              counter={{ value: watch('key'), max: GOAL_KEY_MAX }}
              help="What your code sends with trackConversion(). It can't be changed later."
            >
              <Input {...register('key', { onChange: () => setKeyEdited(true) })} className="mt-2 font-mono" />
            </FormField>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter className="shrink-0 flex-row items-center justify-end gap-3 border-t border-border px-10 py-6">
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="lg">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="lg" loading={pending}>
              Create goal
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}