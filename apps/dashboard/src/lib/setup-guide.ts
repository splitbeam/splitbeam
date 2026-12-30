// The setup guide in the sidebar. Plain module (no 'use client'), because the
// project layout (server) builds the steps and reads the cookie.

import type { ExperimentStatus } from '@splitbeam/assignment-engine';

/** A cookie (not localStorage) so the server already knows to leave the guide out: no flash on load */
export const setupGuideHiddenCookie = (projectId: string) => `sb_setup_guide_hidden_${projectId}`;

/** Set the first time the guide opens by itself, so it only does that once per project */
export const setupGuideSeenCookie = (projectId: string) => `sb_setup_guide_seen_${projectId}`;

export type SetupProgress = {
  hasGoal: boolean;
  hasExperiment: boolean;
  hasStarted: boolean; // stopped counts too: it ran at some point
  /** Where "Start it" goes: the first draft, if there is one */
  firstDraftId: number | null;
};

export function setupProgress(
  goals: unknown[],
  experiments: { id: number; status: ExperimentStatus }[]
): SetupProgress {
  return {
    hasGoal: goals.length > 0,
    hasExperiment: experiments.length > 0,
    hasStarted: experiments.some((experiment) => experiment.status !== 'draft'),
    firstDraftId: experiments.find((experiment) => experiment.status === 'draft')?.id ?? null,
  };
}

export const isSetupDone = (progress: SetupProgress) =>
  progress.hasGoal && progress.hasExperiment && progress.hasStarted;
