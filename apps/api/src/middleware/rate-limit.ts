import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { clientIp } from '../lib/client-ip.ts';
import { AppError } from '../lib/errors.ts';
import { HttpStatus } from '../lib/http-status.ts';

// 10 attempts per 15 minutes per client IP (see clientIp), for signup and login.
// Counts live in memory: fine for one API instance; several instances
// would each keep their own count (a shared store like Redis fixes that).
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Not req.ip: Railway's hop count isn't fixed, and through the dashboard req.ip
  // is the dashboard server. ipKeyGenerator groups IPv6 addresses per block.
  keyGenerator: (req) => ipKeyGenerator(clientIp(req)),
  handler: (req, res, next) => {
    next(new AppError(HttpStatus.TOO_MANY_REQUESTS, 'TOO_MANY_REQUESTS', 'Too many attempts, try again later'));
  },
    skip: () => process.env.NODE_ENV === 'test',
});


// Per API key (environment), for SDK event ingestion. Must run after requireApiKey.
export const eventsRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 3000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => String(req.environmentId),
  handler: (req, res, next) => {
    next(new AppError(HttpStatus.TOO_MANY_REQUESTS, 'TOO_MANY_REQUESTS', 'Too many event requests, slow down'));
  },
    skip: () => process.env.NODE_ENV === 'test',
});