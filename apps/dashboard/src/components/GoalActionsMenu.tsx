'use client';

import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type MouseEvent } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { createGoalSchema } from '@/lib/validation/goal';
import { GOAL_NAME_MAX } from '@/lib/validation/limits';

type GoalProps = { projectId: string; goalId: number; goalName: string };

export function GoalActionsMenu(props: GoalProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDialog, setActiveDialog] = useState<'rename' | 'delete' | null>(null);

  function openDialog(dialog: 'rename' | 'delete') {
    setMenuOpen(false);
    setActiveDialog(dialog);
  }

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" size="icon" aria-label="More actions">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 border-border bg-popover p-1">
          <button
            type="button"
            onClick={() => openDialog('rename')}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
          >
            <Pencil className="h-4 w-4" />
            Rename
          </button>
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            onClick={() => openDialog('delete')}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </PopoverContent>
      </Popover>

      {/* Siblings of the Popover, so they survive when the menu closes */}
      <RenameGoalDialog
        {...props}
        open={activeDialog === 'rename'}
        onOpenChange={(next) => setActiveDialog(next ? 'rename' : null)}
      />
      <DeleteGoalDialog
        {...props}
        open={activeDialog === 'delete'}
        onOpenChange={(next) => setActiveDialog(next ? 'delete' : null)}
      />
    </>
  );
}

type DialogProps = GoalProps & { open: boolean; onOpenChange: (open: boolean) => void };

const renameSchema = createGoalSchema.pick({ name: true });

function RenameGoalDialog({ projectId, goalId, goalName, open, onOpenChange }: DialogProps) {
  const router = useRouter();
  const { register, handleSubmit, reset, watch, formState, assignServerErrors } = useZodForm(renameSchema, {
    defaultValues: { name: goalName },
  });
  const { run, pending, error, clearErrors } = useApiRequest();

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    if (next) {
      reset({ name: goalName }); // start from the saved name every time
      clearErrors();
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      `/api/projects/${projectId}/goals/${goalId}`,
      { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to rename goal',
      assignServerErrors
    );
    if (!body) return;
    onOpenChange(false);
    router.refresh();
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[85vh] w-full max-w-4xl flex-col gap-0 overflow-hidden border-border bg-card p-0">
        <DialogHeader className="shrink-0 border-b border-border px-10 py-6">
          <DialogTitle className="text-2xl">Rename goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate>
          <div className="space-y-6 px-10 py-6">
            <FormField
              id="rename-goal-name"
              label="Name"
              error={formState.errors.name}
              counter={{ value: watch('name'), max: GOAL_NAME_MAX }}
              help="Only the name changes. The key stays the same, so your code keeps working."
            >
              <Input {...register('name')} autoFocus className="mt-2" />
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
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteGoalDialog({ projectId, goalId, goalName, open, onOpenChange }: DialogProps) {
  const router = useRouter();
  const { run, pending, error, clearErrors } = useApiRequest();

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); // keep the dialog open until the request finishes
    if (pending) return;

    // 204 No Content: our api helper returns undefined, so check for errors instead of a body
    const body = await run(`/api/projects/${projectId}/goals/${goalId}`, { method: 'DELETE' }, 'Failed to delete goal');
    if (body === null) return;

    onOpenChange(false);
    router.refresh();
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) clearErrors();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &quot;{goalName}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Goals used by an experiment, or with recorded conversions, can&apos;t be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            loading={pending}
            onClick={handleConfirm}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}