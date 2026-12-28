// Reads and checks environment variables in one place.
// If a required variable is missing, the server should refuse to start.

import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3000),
  DASHBOARD_ORIGIN: z.url(),
  // Shared with the dashboard, so the API can trust the client IP it forwards.
  // Optional: without it, the dashboard's header is simply never trusted.
  DASHBOARD_PROXY_SECRET: z.string().min(32).optional(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment variables:');
  for (const issue of result.error.issues) {
    console.error(`- ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = result.data;