import type { ExperimentDetail } from './types';

/**
 * What still blocks starting this experiment. Same rules as the API's
 * changeStatus, so the button can explain before the click. Empty = ready.
 */
export function getStartBlockers(experiment: Pick<ExperimentDetail, 'status' | 'variants' | 'goals'>): string[] {
  if (experiment.status === 'running') return [];

  const { variants, goals } = experiment;
  const blockers: string[] = [];

  if (variants.length < 2) blockers.push('Add at least 2 variants');
  if (variants.filter((variant) => variant.is_control).length !== 1) blockers.push('Mark exactly one variant as control');

  const totalWeight = variants.reduce((sum, variant) => sum + variant.weight, 0);
  if (totalWeight !== 100) blockers.push(`Variant weights must add up to 100 (now ${totalWeight})`);

  // The API only checks goals the first time an experiment starts
  if (experiment.status === 'draft' && !goals.some((goal) => goal.is_primary)) {
    blockers.push('Choose a primary goal');
  }

  return blockers;
}