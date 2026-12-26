import { cache } from 'react';
import { ApiError, api } from '@/lib/api';
import type { ExperimentDetail, ExperimentResults } from '@/lib/types';

export const getExperiment = cache(async (projectId: string, experimentId: string) => {
  try {
    const { experiment } = await api<{ experiment: ExperimentDetail }>(
      `/projects/${projectId}/experiments/${experimentId}`,
    );
    return experiment;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

/** null when the experiment has no primary goal yet (API answers 409) */
export async function getResults(projectId: string, experimentId: string) {
  try {
    const { results } = await api<{ results: ExperimentResults }>(
      `/projects/${projectId}/experiments/${experimentId}/results`,
    );
    return results;
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return null;
    throw error;
  }
}