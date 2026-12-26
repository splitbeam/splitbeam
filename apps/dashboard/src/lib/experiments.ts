import { cache } from 'react';
import { ApiError, api } from '@/lib/api';
import type { ExperimentDetail } from '@/lib/types';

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