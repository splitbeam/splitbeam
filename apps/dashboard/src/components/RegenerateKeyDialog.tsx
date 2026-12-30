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

export function RegenerateKeyDialog({
  projectId,
  environmentId,
  environmentName,
  open,
  onOpenChange,
}: {
  projectId: string;
  environmentId: number;
  environmentName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { run, pending, error } = useApiRequest();

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (pending) return;

    const body = await run(
      `/api/projects/${projectId}/environments/${environmentId}/api-key/regenerate`,
      { method: 'POST' },
      'Failed to regenerate API key',
    );
    if (!body) return;

    onOpenChange(false);
    router.refresh();
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Regenerate the {environmentName} key?</AlertDialogTitle>
          <AlertDialogDescription>
            The current key stops working immediately. Any app using it will fail until you update it with
            the new key.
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
            Regenerate
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}