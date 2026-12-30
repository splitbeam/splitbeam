'use client';

import { useRouter } from 'next/navigation';
import { type MouseEvent } from 'react';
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
import { useApiRequest } from '@/hooks/useApiRequest';

export function ArchiveExperimentDialog({
  projectId,
  experimentId,
  experimentName,
  open,
  onOpenChange,
  redirectTo,
}: {
  projectId: string;
  experimentId: string;
  experimentName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where to go after archiving. Omit to stay on the page and refresh (e.g. a table row). */
  redirectTo?: string;
}) {
  const router = useRouter();
  const { run, pending, error } = useApiRequest();

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); // keep the dialog open until the request finishes
    if (pending) return;

    const body = await run(
      `/api/projects/${projectId}/experiments/${experimentId}/archive`,
      { method: 'POST' },
      'Failed to archive experiment'
    );
    if (!body) return;

    onOpenChange(false);
    if (redirectTo) router.push(redirectTo);
    router.refresh();
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive &quot;{experimentName}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be hidden from the experiments list. Its results data is kept.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            loading={pending}
            onClick={handleConfirm}
            className="bg-destructive-fill text-white hover:bg-destructive-fill/90"
          >
            Archive
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}