import { z } from 'zod';

/**
 * The Activity page's filter chips, and which entity types each one covers.
 * Folders count as experiments (they only hold experiments).
 */
export const ACTIVITY_TYPES = {
  experiments: ['experiment', 'folder'],
  goals: ['goal'],
  keys: ['environment', 'api_key', 'context_key'],
  project: ['project'],
} as const;

export const listAuditLogsQuerySchema = z.object({
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['experiments', 'goals', 'keys', 'project']).optional(),
  user: z.string().trim().toLowerCase().email().optional(),
});

export type ListAuditLogsQuery = z.infer<typeof listAuditLogsQuerySchema>;
