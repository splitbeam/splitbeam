import type { ExperimentStatus } from '@splitbeam/assignment-engine';
import type { FC } from 'react';
import { Badge, type badgeVariants } from '@/components/ui/badge';
import type { VariantProps } from 'class-variance-authority';

export const STATUS_VARIANTS: Record<ExperimentStatus, VariantProps<typeof badgeVariants>['variant']> = {
  running: 'success',
  stopped: 'neutral',
  draft: 'warning',
};

/** What people see; the raw values stay lowercase in the API and database */
export const STATUS_LABEL: Record<ExperimentStatus, string> = {
  draft: 'Draft',
  running: 'Running',
  stopped: 'Stopped',
};

export const STATUS_DOT_CLASS: Record<ExperimentStatus, string> = {
  running: 'bg-success',
  draft: 'bg-warning',
  stopped: 'bg-neutral',
};

type StatusBadgeProps = { status: ExperimentStatus };

export const StatusBadge: FC<StatusBadgeProps> = ({ status }) => (
  <Badge variant={STATUS_VARIANTS[status] ?? 'neutral'}>{STATUS_LABEL[status]}</Badge>
);
