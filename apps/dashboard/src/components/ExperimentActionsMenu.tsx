'use client';

import type { ExperimentStatus } from '@splitbeam/assignment-engine';
import { Archive, MoreVertical, Copy } from 'lucide-react';
import { useState } from 'react';
import { ArchiveExperimentDialog } from '@/components/ArchiveExperimentDialog';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DuplicateExperimentDialog } from '@/components/DuplicateExperimentDialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ExperimentActionsMenu({
  projectId,
  experimentId,
  experimentName,
  status,
  redirectOnArchiveTo,
  experimentKey
}: {
  projectId: string;
  experimentId: string;
  experimentName: string;
  status: ExperimentStatus;
  /** Where to go after archiving. Omit to stay on the page (e.g. a table row). */
  redirectOnArchiveTo?: string;
  experimentKey: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDialog, setActiveDialog] = useState<'duplicate' | 'archive' | null>(null);
  const isRunning = status === 'running'; // the API refuses to archive running experiments

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" size="icon" aria-label="More actions">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-56 p-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setActiveDialog('duplicate');
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-foreground/[0.06]"
          >
            <Copy className="h-4 w-4" />
            Duplicate
          </button>
          <div className="my-1 h-px bg-border" />

          {isRunning ? (
            <Tooltip>
              <TooltipTrigger asChild>
                {/* A disabled button sends no mouse events, so the tooltip sits on this span */}
                <span tabIndex={0} className="block cursor-not-allowed rounded-md">
                  <button
                    type="button"
                    disabled
                    className="pointer-events-none flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-muted-foreground opacity-60"
                  >
                    <Archive className="h-4 w-4" />
                    Archive
                  </button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="left">
                <div className="space-y-1 py-0.5">
                  <p className="font-medium">A running experiment can&apos;t be archived</p>
                  <p className="text-[#4B5470]">Stop it first, then archive it.</p>
                </div>
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setActiveDialog('archive');
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
            >
              <Archive className="h-4 w-4" />
              Archive
            </button>
          )}
        </PopoverContent>
      </Popover>

      <DuplicateExperimentDialog
        projectId={projectId}
        experimentId={experimentId}
        experimentKey={experimentKey}
        experimentName={experimentName}
        open={activeDialog === 'duplicate'}
        onOpenChange={(next) => setActiveDialog(next ? 'duplicate' : null)}
      />
      <ArchiveExperimentDialog
        projectId={projectId}
        experimentId={experimentId}
        experimentName={experimentName}
        open={activeDialog === 'archive'}
        onOpenChange={(next) => setActiveDialog(next ? 'archive' : null)}
        redirectTo={redirectOnArchiveTo}
      />
    </>
  );
}