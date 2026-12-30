'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState, type FC } from 'react';
import { Button } from '@/components/ui/button';
import { InlineError } from '@/components/ui/inline-error';
import { useApiRequest } from '@/hooks/useApiRequest';
import { describeActivity, type ActivityKind, type ActivityLine, type ActivityLookup, type ActivityFilter } from '@/lib/activity';
import { getInitials } from '@/lib/avatar-color';
import { dayKey, formatDateTime, formatDayLabel, formatTime } from '@/lib/format-date';
import type { AuditLog } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
  projectId: string;
  initialLogs: AuditLog[];
  initialCursor: number | null;
  type: ActivityFilter | null;
  user: string | null;
  lookup: ActivityLookup;
  myEmail: string;
};

const KIND: Record<ActivityKind, { label: string; className: string }> = {
  experiment: { label: 'Experiment', className: 'text-link' },
  goal: { label: 'Goal', className: 'text-warning' },
  key: { label: 'SDK key', className: 'text-success' },
  project: { label: 'Project', className: 'text-muted-foreground' },
};

/**
 * The full activity list: grouped by day, with "Load more" for older entries.
 * The page re-mounts this (via `key`) whenever the filters change, so the
 * loaded pages always belong to the current filters.
 */
export const ActivityFeed: FC<Props> = ({ projectId, initialLogs, initialCursor, type, user, lookup, myEmail }) => {
  const base = `/projects/${projectId}`;
  const [logs, setLogs] = useState(initialLogs);
  const [cursor, setCursor] = useState(initialCursor);
  const { run, pending, error } = useApiRequest();

  // UTC on the server and first render (same output on both), then the viewer's zone
  const [timeZone, setTimeZone] = useState('UTC');
  useEffect(() => setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  const days = useMemo(() => {
    const groups: { key: string; label: string; lines: ActivityLine[] }[] = [];
    const now = new Date();
    for (const log of logs) {
      const line = describeActivity(log, base, lookup, myEmail);
      const key = dayKey(line.at, timeZone);
      const last = groups[groups.length - 1];
      if (last?.key === key) last.lines.push(line);
      else groups.push({ key, label: formatDayLabel(line.at, now, timeZone), lines: [line] });
    }
    return groups;
  }, [logs, base, lookup, myEmail, timeZone]);

  async function loadMore() {
    if (cursor === null) return;
    const params = new URLSearchParams({ cursor: String(cursor), limit: '20' });
    if (type) params.set('type', type);
    if (user) params.set('user', user);
    const body = await run<{ auditLogs: AuditLog[]; nextCursor: number | null }>(
      `/api/projects/${projectId}/audit-logs?${params}`,
      { method: 'GET' },
      'Failed to load more activity',
    );
    if (!body) return;
    setLogs((current) => [...current, ...body.auditLogs]);
    setCursor(body.nextCursor);
  }

  if (logs.length === 0) {
    return (
      <div className="mt-4 rounded-lg border border-border bg-card px-6 py-12 text-center">
        <p className="text-base font-medium">No activity here</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {type || user ? 'Nothing matches these filters yet.' : 'Changes to experiments, goals and keys show up here.'}
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Activity" className="mt-4 overflow-hidden rounded-lg border border-border bg-card">
      {days.map((day, index) => (
        <div key={day.key}>
          <h2 className={cn('bg-sidebar px-[18px] py-2 text-xs font-medium text-muted-foreground', index > 0 && 'border-t border-border')}>
            {day.label}
          </h2>
          <ul>
            {day.lines.map((line) => (
              <ActivityRow key={line.id} line={line} timeZone={timeZone} />
            ))}
          </ul>
        </div>
      ))}

      {cursor !== null && (
        <div className="flex flex-col items-center gap-2 border-t border-border p-3.5">
          <Button variant="outline" size="sm" loading={pending} onClick={loadMore} className="text-[13px]">
            Load more
          </Button>
          {error && <InlineError message={error} />}
        </div>
      )}
    </section>
  );
};

const ActivityRow: FC<{ line: ActivityLine; timeZone: string }> = ({ line, timeZone }) => {
  const [open, setOpen] = useState(false);
  const kind = KIND[line.kind];
  const detailsId = `activity-${line.id}-changes`;

  return (
    <li className="border-t border-border px-[18px] py-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-link"
        >
          {getInitials(line.actorName)}
        </span>
        <p className="min-w-0 flex-1 text-sm text-foreground/80">
          <span className="font-medium text-foreground" title={line.actorEmail ?? undefined}>
            {line.actor}
          </span>{' '}
          {line.verb}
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
          {line.changes && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((value) => !value)}
              className={cn(
                'ml-2 inline-flex h-[22px] items-center gap-1 rounded-md px-1.5 align-middle text-xs text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                open && 'bg-foreground/[0.06]',
              )}
            >
              {open ? 'Hide' : 'Changes'}
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} aria-hidden="true" />
            </button>
          )}
        </p>
        <span className={cn('hidden w-24 shrink-0 text-right text-xs sm:block', kind.className)}>{kind.label}</span>
        <time
          dateTime={line.at}
          title={formatDateTime(line.at, timeZone)}
          className="w-[72px] shrink-0 text-right text-xs tabular-nums text-muted-foreground"
        >
          {formatTime(line.at, timeZone)}
        </time>
      </div>

      {line.changes && open && (
        <div id={detailsId} className="ml-[38px] mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <ChangeBox title="Before" lines={line.changes.before} className="text-destructive" />
          <ChangeBox title="After" lines={line.changes.after} className="text-success" />
        </div>
      )}
    </li>
  );
};

const ChangeBox: FC<{ title: string; lines: string[]; className: string }> = ({ title, lines, className }) => (
  <div className="rounded-lg border border-popover-border bg-sidebar px-3 py-2.5 text-xs">
    <p className="mb-1.5 font-medium text-muted-foreground">{title}</p>
    <ul className={cn('space-y-0.5 font-mono', className)}>
      {lines.map((text, index) => (
        <li key={index} className="break-words">
          {text}
        </li>
      ))}
    </ul>
  </div>
);
