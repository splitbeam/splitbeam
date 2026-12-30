import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { FC } from 'react';

// One template for the header and every row, so the columns line up.
// The last column is fixed: an "auto" column sizes to its own content, which
// differs between the header (empty) and the rows ("View results").
const COLUMNS = 'grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_96px] gap-4';

export type RunningExperiment = { id: number; name: string; key: string; primaryGoal: string | null };

/**
 * Experiments taking traffic right now.
 * Visitors and lift come later, with a batch results endpoint (one request for
 * all experiments instead of one per row).
 */
export const RunningNow: FC<{ base: string; experiments: RunningExperiment[] }> = ({ base, experiments }) => (
  <section aria-labelledby="running-now" className="rounded-lg border border-border bg-card">
    <div className="flex items-baseline justify-between px-[18px] pb-2.5 pt-4">
      <h2 id="running-now" className="text-lg font-semibold">
        Running now
      </h2>
      <Link href={`${base}/experiments`} className="inline-flex items-center gap-1 text-sm text-link hover:underline">
        All experiments <ArrowRight className="h-[14px] w-[14px]" aria-hidden="true" />
      </Link>
    </div>

    {experiments.length === 0 ? (
      <p className="border-t border-border px-[18px] py-4 text-sm text-muted-foreground">
        Nothing is running. Start a draft to begin collecting results.
      </p>
    ) : (
      <>
        <div className={`${COLUMNS} bg-sidebar px-[18px] py-2 text-xs font-medium text-muted-foreground`}>
          <span>Experiment</span>
          <span>Primary goal</span>
          <span className="sr-only">Results</span>
        </div>
        <ul>
          {experiments.map((experiment) => (
            <li key={experiment.id} className="border-t border-border">
              <Link
                href={`${base}/experiments/${experiment.id}?tab=results`}
                className={`group ${COLUMNS} items-center px-[18px] py-3 transition-colors hover:bg-foreground/[0.03]`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-base font-medium">{experiment.name}</span>
                  <span className="mt-0.5 block truncate font-mono text-xs text-muted-foreground">{experiment.key}</span>
                </span>
                <span className="truncate text-sm text-foreground/80">{experiment.primaryGoal ?? '—'}</span>
                <span className="text-right text-sm text-muted-foreground transition-colors group-hover:text-foreground">
                  View results
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )}
  </section>
);
