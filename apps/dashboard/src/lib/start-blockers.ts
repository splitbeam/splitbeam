import type { StartBlocker } from './types';

// The API decides the rule, the dashboard decides the wording
// Each line says what's missing; the tooltip heading says why it matters.
const START_BLOCKER_TEXT: Record<StartBlocker, string> = {
  TOO_FEW_VARIANTS: 'It needs at least 2 variants.',
  NEEDS_ONE_CONTROL: 'Exactly one variant must be the control.',
  WEIGHTS_NOT_100: 'Variant weights must add up to 100%.',
  NO_PRIMARY_GOAL: 'It needs a primary goal.',
};

export function startBlockerMessages(codes: StartBlocker[]): string[] {
  // ?? code: show the raw code if the API sends one this dashboard doesn't know yet
  return codes.map((code) => START_BLOCKER_TEXT[code] ?? code);
}