'use client';

import type { ExperimentStatus } from '@splitbeam/assignment-engine';
import type { VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import { FC, useMemo, useState } from 'react';
import { CreateExperimentDialog } from '@/components/CreateExperimentDialog';
import { ExperimentActionsMenu } from '@/components/ExperimentActionsMenu';
import { ExperimentStatusControl } from '@/components/ExperimentStatusControl';
import { Badge, type badgeVariants } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TabButton, TabsList } from '@/components/ui/tabs';
import { DateTime } from '@/components/ui/date-time';
import type { ResultSummary } from '@/lib/stats-format';
import type { Environment } from '@/lib/types';

export type ExperimentRow = {
  id: string;
  key: string;
  name: string;
  status: ExperimentStatus;
  primaryGoal: string | null;
  createdAt: string;
  result: ResultSummary;
  seed: number;
  startBlockers: string[];
};

type ExperimentsTableProps = {
  projectId: string;
  experiments: ExperimentRow[];
  environments: Environment[];
  /** Tab to open on, from ?status= (the Overview status line links here) */
  initialStatus?: ExperimentStatus | null;
};

const STATUS_TABS: { label: string; status: ExperimentStatus | null }[] = [
  { label: 'All Experiments', status: null },
  { label: 'Running', status: 'running' },
  { label: 'Drafts', status: 'draft' },
  { label: 'Stopped', status: 'stopped' },
];

const RESULT_VARIANTS: Record<ResultSummary['tone'], VariantProps<typeof badgeVariants>['variant']> = {
  win: 'success',
  loss: 'danger',
  pending: 'neutral',
  'no-data': 'neutral',
};

export const ExperimentsTable: FC<ExperimentsTableProps> = ({ projectId, experiments, environments, initialStatus = null }) => {
  const [activeStatus, setActiveStatus] = useState<ExperimentStatus | null>(initialStatus);
  const [search, setSearch] = useState('');

  const countByStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const experiment of experiments) {
      counts[experiment.status] = (counts[experiment.status] ?? 0) + 1;
    }
    return counts;
  }, [experiments]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return experiments.filter((experiment) => {
      if (activeStatus && experiment.status !== activeStatus) return false;
      if (!query) return true;
      return experiment.name.toLowerCase().includes(query) || experiment.key.toLowerCase().includes(query);
    });
  }, [experiments, activeStatus, search]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Experiments</h1>
        <CreateExperimentDialog projectId={projectId} environments={environments} />
      </div>

      <TabsList className="mt-6">
        {STATUS_TABS.map(({ label, status }) => {
          const count = status ? (countByStatus[status] ?? 0) : experiments.length;
          return (
            <TabButton key={label} selected={activeStatus === status} onClick={() => setActiveStatus(status)}>
              {label}
              <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">{count}</span>
            </TabButton>
          );
        })}
      </TabsList>

      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search..."
        className="mt-4 max-w-sm"
      />

      <div className="mt-4">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead>Experiment</TableHead>
              <TableHead>Primary goal</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Result</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  {experiments.length === 0 ? 'No experiments yet.' : 'No experiments match.'}
                </TableCell>
              </TableRow>
            )}
            {filtered.map((experiment) => (
              <TableRow key={experiment.id}>
                <TableCell>
                  <Link
                    href={`/projects/${projectId}/experiments/${experiment.id}`}
                    className="font-medium hover:underline"
                  >
                    {experiment.name}
                  </Link>
                  <div className="text-xs text-muted-foreground">{experiment.key}</div>
                </TableCell>
                <TableCell className="text-muted-foreground">{experiment.primaryGoal ?? '—'}</TableCell>
                <TableCell className="text-muted-foreground"><DateTime value={experiment.createdAt} /></TableCell>
                <TableCell>
                  <ExperimentStatusControl
                    variant="select"
                    projectId={projectId}
                    experimentName={experiment.name}
                    status={experiment.status}
                    experimentId={experiment.id}
                    startBlockers={experiment.startBlockers}
                  />
                </TableCell>
                <TableCell>
                  <Badge variant={RESULT_VARIANTS[experiment.result.tone]}>{experiment.result.label}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <ExperimentActionsMenu
                    projectId={projectId}
                    experimentId={experiment.id}
                    experimentName={experiment.name}
                    status={experiment.status}
                    experimentKey={experiment.key}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
