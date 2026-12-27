import { z } from 'zod';
import { requiredText, stringField } from './fields';
import { GOAL_KEY_MAX, GOAL_NAME_MAX } from './limits';

// Same rule as the API's createGoalSchema
export const GOAL_KEY_RE = /^[a-z][a-z0-9_]*$/;

export const createGoalSchema = z.object({
  name: requiredText(1, GOAL_NAME_MAX),
  key: stringField()
    .min(1, { error: 'is required', abort: true })
    .max(GOAL_KEY_MAX, `must be at most ${GOAL_KEY_MAX} characters`)
    .regex(GOAL_KEY_RE, 'must start with a lowercase letter and use only lowercase letters, numbers and underscores'),
});

/** "Amount Submitted" → "amount_submitted" */
export function goalKeyFromName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_') // spaces and symbols become _
    .replace(/^[^a-z]+/, '') // must start with a letter
    .replace(/_+$/, '') // no _ at the end
    .slice(0, GOAL_KEY_MAX);
}