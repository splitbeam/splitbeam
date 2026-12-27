import { describe, expect, it } from 'vitest';
import { getStartBlockers } from '../src/modules/experiments/readiness.ts';

const ready = { status: 'draft' as const, variant_count: 2, control_count: 1, weight_total: 100, has_primary_goal: true };

describe('getStartBlockers', () => {
  it('is empty for a ready draft', () => {
    expect(getStartBlockers(ready)).toEqual([]);
  });

  it('needs a primary goal to start a draft', () => {
    expect(getStartBlockers({ ...ready, has_primary_goal: false })).toEqual(['NO_PRIMARY_GOAL']);
  });

  it('does not check goals when restarting a stopped experiment', () => {
    expect(getStartBlockers({ ...ready, status: 'stopped', has_primary_goal: false })).toEqual([]);
  });

  it('reports every problem at once', () => {
    expect(getStartBlockers({ ...ready, variant_count: 1, weight_total: 50, has_primary_goal: false })).toEqual([
      'TOO_FEW_VARIANTS',
      'WEIGHTS_NOT_100',
      'NO_PRIMARY_GOAL',
    ]);
  });
});