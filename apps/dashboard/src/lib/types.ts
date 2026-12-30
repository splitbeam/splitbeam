// Shapes of the Splitbeam API's responses.
// This file grows as we rewire each page.

import type { TargetingRule } from '@splitbeam/assignment-engine';

export type User = {
  id: number;
  name: string;
  email: string;
};

export type ProjectRole = 'admin' | 'member';

/** One row of GET /projects */
export type ProjectSummary = {
  id: number;
  name: string;
  created_at: string;
  role: ProjectRole;
  experiment_count: number;
};

/** GET /projects/:id */
export type Project = {
  id: number;
  name: string;
  role: ProjectRole;
};

/** One row of GET /projects/:id/context-keys */
export type ContextKey = {
  id: number;
  key: string;
  name: string | null; // null for keys created before names existed
  type: 'string' | 'number' | 'boolean';
};

export type Environment = {
  id: number;
  name: string;
  created_at: string;
  api_key: string | null;
};

export type ExperimentStatus = 'draft' | 'running' | 'stopped';

export type ExperimentSummary = {
  id: number;
  key: string;
  name: string;
  status: ExperimentStatus;
  environment_id: number;
  folder_id: number | null;
  created_at: string;
  start_blockers: StartBlocker[];
};

/** One row of GET /projects/:id/audit-logs (newest first) */
export type AuditLog = {
  id: number;
  user_email: string | null;
  action: 'create' | 'update' | 'delete';
  entity_type: string;
  entity_id: number | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
};

/** A row from GET /projects/:id/experiments (the list adds the primary goal's name) */
export type ExperimentListItem = ExperimentSummary & { primary_goal_name: string | null };

export type Variant = {
  id: number;
  key: string;
  name: string;
  is_control: boolean;
  weight: number;
  position: number;
};

export type ExperimentGoal = {
  id: number;
  key: string;
  name: string;
  is_primary: boolean;
};

export type ExperimentDetail = ExperimentSummary & {
  description: string | null;
  targeting: TargetingRule[];
  seed: number;
  archived_at: string | null;
  updated_at: string;
  variants: Variant[];
  goals: ExperimentGoal[];
};

export type Goal = {
  id: number;
  key: string;
  name: string;
  created_at: string;
};

export type ResultsVariant = {
  key: string;
  isControl: boolean;
  visitors: number;
  conversions: number;
  // Missing when there isn't enough data to compute them
  conversionRate?: number;
  relativeLift?: number | null;
  pValue?: number | null;
  isSignificant?: boolean;
  confidenceInterval: [number | null, number | null];
};

export type ExperimentResults = {
  goal: { id: number; key: string; name: string };
  variants: ResultsVariant[];
};

/** Codes from the API: why an experiment can't start yet */
export type StartBlocker = 'TOO_FEW_VARIANTS' | 'NEEDS_ONE_CONTROL' | 'WEIGHTS_NOT_100' | 'NO_PRIMARY_GOAL';