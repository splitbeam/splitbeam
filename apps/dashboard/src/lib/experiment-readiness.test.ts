import { describe, expect, it } from 'vitest';
import { getStartBlockers } from './experiment-readiness';

const control = { id: 1, key: 'control', name: 'Control', is_control: true, weight: 50, position: 1 };
const variantB = { id: 2, key: 'variant-b', name: 'Variant B', is_control: false, weight: 50, position: 2 };
const primaryGoal = { id: 1, key: 'purchase', name: 'Purchase', is_primary: true };

describe('getStartBlockers', () => {
  it('is empty for a ready draft', () => {
    expect(getStartBlockers({ status: 'draft', variants: [control, variantB], goals: [primaryGoal] })).toEqual([]);
  });

  it('needs a primary goal to start a draft', () => {
    expect(getStartBlockers({ status: 'draft', variants: [control, variantB], goals: [] })).toEqual([
      'Choose a primary goal',
    ]);
  });

  it('does not check goals when restarting a stopped experiment', () => {
    expect(getStartBlockers({ status: 'stopped', variants: [control, variantB], goals: [] })).toEqual([]);
  });

  it('reports weights that do not add up to 100', () => {
    const blockers = getStartBlockers({
      status: 'draft',
      variants: [control, { ...variantB, weight: 30 }],
      goals: [primaryGoal],
    });
    expect(blockers).toEqual(['Variant weights must add up to 100 (now 80)']);
  });
});