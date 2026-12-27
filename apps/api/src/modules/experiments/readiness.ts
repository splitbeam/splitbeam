// Whether an experiment can start, and if not, why. This is the one place
// for that rule: changeStatus uses it to refuse, and the list and detail
// endpoints use it to tell the dashboard.

export type StartBlocker = 'TOO_FEW_VARIANTS' | 'NEEDS_ONE_CONTROL' | 'WEIGHTS_NOT_100' | 'NO_PRIMARY_GOAL';

export type ReadinessFacts = {
  status: 'draft' | 'running' | 'stopped';
  variant_count: number;
  control_count: number;
  weight_total: number;
  has_primary_goal: boolean;
};

// The SQL for the facts above. The experiments table must be aliased as "e".
// A fixed string with no user input, so putting it into a query is safe.
export const READINESS_COLUMNS = `
  (SELECT count(*)::int FROM variants v WHERE v.experiment_id = e.id)                   AS variant_count,
  (SELECT count(*)::int FROM variants v WHERE v.experiment_id = e.id AND v.is_control)  AS control_count,
  (SELECT coalesce(sum(v.weight), 0)::int FROM variants v WHERE v.experiment_id = e.id) AS weight_total,
  EXISTS (SELECT 1 FROM experiment_goals eg WHERE eg.experiment_id = e.id AND eg.is_primary) AS has_primary_goal`;

export function getStartBlockers(facts: ReadinessFacts): StartBlocker[] {
  if (facts.status === 'running') return [];

  const blockers: StartBlocker[] = [];
  if (facts.variant_count < 2) blockers.push('TOO_FEW_VARIANTS');
  if (facts.control_count !== 1) blockers.push('NEEDS_ONE_CONTROL');
  if (facts.weight_total !== 100) blockers.push('WEIGHTS_NOT_100');
  // Goals are only checked the first time an experiment starts
  if (facts.status === 'draft' && !facts.has_primary_goal) blockers.push('NO_PRIMARY_GOAL');
  return blockers;
}

/** Replaces the raw facts in a row with the answer: start_blockers */
export function withStartBlockers<T extends ReadinessFacts>(row: T) {
  const { variant_count, control_count, weight_total, has_primary_goal, ...rest } = row;
  return { ...rest, start_blockers: getStartBlockers(row) };
}