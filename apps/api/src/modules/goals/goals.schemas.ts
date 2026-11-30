import { z } from 'zod';

export const createGoalSchema = z.object({
  key: z
    .string()
    .trim()
    .max(64)
    .regex(/^[a-z][a-z0-9_]*$/, 'must start with a lowercase letter and use only lowercase letters, numbers and underscores'),
  name: z.string().trim().min(1).max(100),
});

// The key is a contract with the customer's code, so only the name can change.
export const renameGoalSchema = z.object({
  name: z.string().trim().min(1).max(100),
});
