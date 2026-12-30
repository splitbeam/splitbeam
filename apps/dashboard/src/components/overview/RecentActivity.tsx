import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { FC } from 'react';
import { RelativeTime } from '@/components/ui/relative-time';
import type { ActivityLine } from '@/lib/activity';
import { getInitials } from '@/lib/avatar-color';

/** The latest changes in the project, from the audit log */
export const RecentActivity: FC<{ lines: ActivityLine[]; allHref: string }> = ({ lines, allHref }) => (
  <section aria-labelledby="recent-activity" className="rounded-lg border border-border bg-card px-[18px] py-4">
    <h2 id="recent-activity" className="mb-1.5 text-lg font-semibold">
      Recent activity
    </h2>
    {lines.length === 0 ? (
      <p className="py-2 text-sm text-muted-foreground">Nothing yet. Changes to experiments, goals and keys show up here.</p>
    ) : (
      <ul>
        {lines.map((line) => (
          <li key={line.id} className="flex gap-3 py-2.5">
            <span
              aria-hidden="true"
              className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-link"
            >
              {getInitials(line.actorName)}
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-normal text-foreground/80">
                <span className="font-medium text-foreground">{line.actor}</span> {line.verb}
                {line.target &&
                  (line.href ? (
                    <>
                      {' '}
                      <Link href={line.href} className="text-foreground hover:underline">
                        {line.target}
                      </Link>
                    </>
                  ) : (
                    <span className="text-foreground"> {line.target}</span>
                  ))}
              </p>
              <RelativeTime value={line.at} className="mt-px block text-xs text-muted-foreground" />
            </div>
          </li>
        ))}
      </ul>
    )}
    {lines.length > 0 && (
      <Link href={allHref} className="mt-1.5 inline-flex items-center gap-1 text-sm text-link hover:underline">
        View all activity <ArrowRight className="h-[14px] w-[14px]" aria-hidden="true" />
      </Link>
    )}
  </section>
);
