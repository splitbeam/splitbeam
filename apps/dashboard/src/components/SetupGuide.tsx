'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FC } from 'react';
import { CreateExperimentDialog } from '@/components/CreateExperimentDialog';
import { CreateGoalForm } from '@/components/CreateGoalForm';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { setupGuideHiddenCookie, setupGuideSeenCookie, type SetupProgress } from '@/lib/setup-guide';
import type { Environment } from '@/lib/types';
import { cn } from '@/lib/utils';

type SetupGuideProps = { projectId: string; environments: Environment[]; progress: SetupProgress };

type Step = {
  title: string;
  description: string;
  done: boolean;
  action: { label: string } & ({ open: 'goal' | 'experiment' } | { href: string });
};

/**
 * "Get started" at the bottom of the sidebar, on every page of the project.
 * Steps open their dialog right where you are, so you never have to come back
 * to a checklist page. The layout leaves it out once all steps are done.
 */
export const SetupGuide: FC<SetupGuideProps> = ({ projectId, environments, progress }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<'goal' | 'experiment' | null>(null);

  // First visit to a new project: open by itself, once. It stays open until the
  // person clicks a step, clicks outside or presses Esc (no timer: people read at their own pace).
  useEffect(() => {
    const seen = setupGuideSeenCookie(projectId);
    if (document.cookie.split('; ').some((cookie) => cookie.startsWith(`${seen}=`))) return;
    document.cookie = `${seen}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setOpen(true);
  }, [projectId]);

  const base = `/projects/${projectId}`;
  const steps: Step[] = [
    {
      title: 'Add a goal',
      description: 'What your experiments are judged on, like "Purchase".',
      done: progress.hasGoal,
      action: { label: 'Add goal', open: 'goal' },
    },
    {
      title: 'Create an experiment',
      description: 'Pick a goal, set up variants and split the traffic.',
      done: progress.hasExperiment,
      action: { label: 'Create experiment', open: 'experiment' },
    },
    {
      title: 'Start it',
      description: 'Open the experiment and press Start. Visitors start getting variants.',
      done: progress.hasStarted,
      action: {
        label: 'Open experiment',
        href: progress.firstDraftId ? `${base}/experiments/${progress.firstDraftId}` : `${base}/experiments`,
      },
    },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  const nextIndex = steps.findIndex((step) => !step.done);

  function hide() {
    document.cookie = `${setupGuideHiddenCookie(projectId)}=1; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              'mb-2 flex w-full items-center gap-2.5 rounded-md border px-3 py-2 text-base font-medium text-foreground transition-colors',
              open ? 'border-[hsl(228_32%_33%)] bg-popover' : 'border-input bg-ring/[0.06] hover:bg-ring/[0.1]'
            )}
          >
            <ProgressRing done={doneCount} total={steps.length} />
            <span className="flex-1 text-left">Get started</span>
            <span className="text-xs font-medium text-link">
              {doneCount}/{steps.length}
              <span className="sr-only"> steps done</span>
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent side="right" align="end" sideOffset={20} className="w-[300px] p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-base font-semibold">Get started</p>
            <span className="text-xs text-muted-foreground">
              {doneCount} of {steps.length} done
            </span>
          </div>
          <div aria-hidden="true" className="mb-2 mt-2.5 h-1 overflow-hidden rounded-full bg-popover-border">
            <div className="h-full rounded-full bg-ring" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
          </div>

          <ol className="flex flex-col gap-0.5">
            {steps.map((step, index) => {
              const isNext = index === nextIndex;
              if (!isNext) {
                return (
                  <li
                    key={step.title}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 py-2 text-sm',
                      step.done ? 'text-muted-foreground' : 'text-foreground/80'
                    )}
                  >
                    <StepMark number={index + 1} done={step.done} />
                    <span className={cn(step.done && 'line-through decoration-input')}>{step.title}</span>
                    {step.done && <span className="sr-only">(done)</span>}
                  </li>
                );
              }
              const { action } = step;
              return (
                <li key={step.title} className="rounded-md bg-ring/[0.08] p-2.5">
                  <div className="flex items-center gap-2.5 text-sm font-medium">
                    <StepMark number={index + 1} done={false} next />
                    {step.title}
                  </div>
                  <p className="mb-2.5 ml-[30px] mt-1 text-xs leading-relaxed text-muted-foreground">{step.description}</p>
                  {'href' in action ? (
                    <Button asChild className="ml-[30px] h-[30px] px-3 text-xs">
                      <Link href={action.href} onClick={() => setOpen(false)}>
                        {action.label}
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      className="ml-[30px] h-[30px] px-3 text-xs"
                      onClick={() => {
                        setOpen(false);
                        setDialog(action.open);
                      }}
                    >
                      {action.label}
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-2.5 border-t border-popover-border pt-2.5">
            <button
              type="button"
              onClick={hide}
              className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              Hide this guide
            </button>
          </div>
        </PopoverContent>
      </Popover>

      {/* The steps' dialogs, opened right where you are */}
      <CreateGoalForm projectId={projectId} open={dialog === 'goal'} onOpenChange={(next) => setDialog(next ? 'goal' : null)} />
      <CreateExperimentDialog
        projectId={projectId}
        environments={environments}
        open={dialog === 'experiment'}
        onOpenChange={(next) => setDialog(next ? 'experiment' : null)}
      />
    </>
  );
};

const ProgressRing: FC<{ done: number; total: number }> = ({ done, total }) => {
  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx="10" cy="10" r={radius} fill="none" strokeWidth="2.5" className="stroke-popover-border" />
      <circle
        cx="10"
        cy="10"
        r={radius}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - done / total)}
        className="stroke-ring transition-[stroke-dashoffset] duration-300"
      />
    </svg>
  );
};

const StepMark: FC<{ number: number; done: boolean; next?: boolean }> = ({ number, done, next = false }) =>
  done ? (
    <span
      aria-hidden="true"
      className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full bg-success text-background"
    >
      <Check className="h-[11px] w-[11px]" strokeWidth={3.5} />
    </span>
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border-[1.5px] text-[11px] font-semibold',
        next ? 'border-ring text-link' : 'border-input text-muted-foreground'
      )}
    >
      {number}
    </span>
  );
