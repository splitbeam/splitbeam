import { z } from 'zod';

const userIdSchema = z.string().min(1).max(256);
const occurredAtSchema = z.iso.datetime();

const exposureSchema = z.object({
  userId: userIdSchema,
  experimentKey: z.string().min(1).max(100),
  variantKey: z.string().min(1).max(100),
  occurredAt: occurredAtSchema,
});

const conversionSchema = z.object({
  eventId: z.uuid(),
  userId: userIdSchema,
  goalKey: z.string().min(1).max(64),
  value: z.number().finite().optional(),
  occurredAt: occurredAtSchema,
});

export const ingestEventsSchema = z.object({
  exposures: z.array(exposureSchema).max(500).default([]),
  conversions: z.array(conversionSchema).max(500).default([]),
});

export type ExposureInput = z.infer<typeof exposureSchema>;
export type ConversionInput = z.infer<typeof conversionSchema>;