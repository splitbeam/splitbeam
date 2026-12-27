'use client';

import type { ExperimentStatus } from '@splitbeam/assignment-engine';
import { Check, ChevronDown, Rocket } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { STATUS_DOT_CLASS, STATUS_VARIANTS } from '@/components/stats/StatusBadge';
import { Button } from '@/components/ui/button';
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
import { badgeVariants } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useApiRequest } from '@/hooks/useApiRequest';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const NEXT_ACTION: Record<ExperimentStatus, { label: string; next: ExperimentStatus }> = {
  draft: { label: 'Start experiment', next: 'running' },
  running: { label: 'Stop experiment', next: 'stopped' },
  stopped: { label: 'Restart experiment', next: 'running' },
};

// Same rule as the API: an experiment can never go back to draft
const ALLOWED_NEXT: Record<ExperimentStatus, ExperimentStatus[]> = {
  draft: ['running'],
  running: ['stopped'],
  stopped: ['running'],
};

type ExperimentStatusControlProps = {
  projectId: string;
  experimentName: string;
  status: ExperimentStatus;
  variant: 'select' | 'action';
  experimentId: string;
  /** Reasons the experiment can't start yet. Empty or missing = no check (e.g. the list page). */
  startBlockers?: string[];
};

function BlockerList({ reasons }: { reasons: string[] }) {
  if (reasons.length === 1) return <>{reasons[0]}</>;
  return (
    <ul className="list-disc space-y-0.5 pl-4">
      {reasons.map((reason) => (
        <li key={reason}>{reason}</li>
      ))}
    </ul>
  );
}

export function ExperimentStatusControl({
  projectId,
  experimentName,
  status,
  variant,
  experimentId,
  startBlockers = [],
}: ExperimentStatusControlProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { run, pending, error } = useApiRequest();

  async function applyStatus(next: ExperimentStatus) {
    const body = await run(
      `/api/projects/${projectId}/experiments/${experimentId}/status`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) },
      'Failed to update status'
    );
    if (!body) return;
    setConfirmOpen(false);
    router.refresh();
  }

  function requestStatus(next: ExperimentStatus) {
    if (next === 'stopped' && status === 'running') {
      setConfirmOpen(true);
      return;
    }
    applyStatus(next);
  }

  async function handleConfirmStop(e: React.MouseEvent<HTMLButtonElement>) {
    // Radix closes the dialog on any Action click by default — prevent that
    // so the dialog stays open (showing pending/error state) until the
    // request actually resolves.
    e.preventDefault();
    if (pending) return;
    await applyStatus('stopped');
  }

  const confirmDialog = (
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Stop &quot;{experimentName}&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            Traffic stops being bucketed immediately. Existing assignments are kept, but no new visitors
            will be included until you restart it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            loading={pending}
            onClick={handleConfirmStop}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Stop experiment
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  if (variant === 'select') {
    return (
      <>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={pending}
              aria-label={`Change status for ${experimentName}`}
              className={cn(
                badgeVariants({ variant: STATUS_VARIANTS[status] }),
                'group gap-2 rounded-full border border-transparent px-3 py-1.5 text-sm transition-colors',
                'hover:border-current/40 disabled:opacity-60'
              )}
            >
              <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', STATUS_DOT_CLASS[status])} />
              {status}
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 shrink-0 transition-transform group-hover:rotate-180',
                  menuOpen && 'rotate-180'
                )}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-40 border-border bg-popover p-1">
            {[status, ...ALLOWED_NEXT[status]].map((option) => {
              const optionBlocked = option === 'running' && option !== status && startBlockers.length > 0;

              const item = (
                <button
                  key={option}
                  type="button"
                  disabled={optionBlocked}
                  onClick={() => {
                    setMenuOpen(false);
                    if (option !== status) requestStatus(option);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-50"
                >
                  <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', STATUS_DOT_CLASS[option])} />
                  <span className="flex-1 text-left">{option}</span>
                  {option === status && <Check className="h-4 w-4 shrink-0 text-muted-foreground" />}
                </button>
              );

              return optionBlocked ? (
                <Tooltip key={option}>
                  <TooltipTrigger asChild>
                    {/* A disabled button sends no mouse events, so the tooltip sits on this span */}
                    <span tabIndex={0} className="block cursor-not-allowed rounded-md">
                      {item}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <BlockerList reasons={startBlockers} />
                  </TooltipContent>
                </Tooltip>
              ) : (
                item
              );
            })}
          </PopoverContent>
        </Popover>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        {confirmDialog}
      </>
    );
  }

  const { label, next } = NEXT_ACTION[status];
  // Starting/restarting is constructive (primary, filled); stopping halts
  // traffic but isn't destructive to any data, so it gets a quieter
  // primary-tinted outline instead of the same solid fill.
  const isStopping = next === 'stopped';
  const blocked = next === 'running' && startBlockers.length > 0;

  const button = (
    <Button
      type="button"
      loading={pending}
      disabled={blocked}
      onClick={() => requestStatus(next)}
      variant={isStopping ? 'outline' : 'default'}
      className={
        isStopping
          ? 'border-primary/40 text-primary hover:bg-primary/10 hover:text-primary'
          : 'bg-primary/85 hover:bg-primary/95'
      }
    >
      {status === 'draft' && <Rocket />}
      {label}
    </Button>
  );

  return (
    <div className="flex flex-col items-end gap-1">
      {blocked ? (
        <Tooltip>
          <TooltipTrigger asChild>
            {/* A disabled button sends no mouse events, so the tooltip sits on this span */}
            <span tabIndex={0} className="inline-flex cursor-not-allowed rounded-md">
              {button}
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="end">
            <BlockerList reasons={startBlockers} />
          </TooltipContent>
        </Tooltip>
      ) : (
        button
      )}
      {error && <p className="max-w-xs text-right text-xs text-destructive">{error}</p>}
      {confirmDialog}
    </div>
  );
}
