import { Router } from 'express';
import { parseBody } from '../../lib/validate.ts';
import { requireApiKey } from '../../middleware/require-api-key.ts';
import { eventsRateLimit } from '../../middleware/rate-limit.ts';
import { ingestEventsSchema } from './events.schemas.ts';
import { ingestEvents } from './events.service.ts';

export const eventsRouter = Router();

eventsRouter.post('/', requireApiKey, eventsRateLimit, async (req, res) => {
  const input = parseBody(ingestEventsSchema, req.body);
  const result = await ingestEvents(req.environmentId!, input);
  res.json(result);
});