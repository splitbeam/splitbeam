import { timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import type { Request } from 'express';
import { config } from '../config.ts';

export const CLIENT_IP_HEADER = 'x-splitbeam-client-ip';
export const PROXY_SECRET_HEADER = 'x-splitbeam-proxy-secret';

function sameSecret(sent: string, expected: string): boolean {
  const a = Buffer.from(sent);
  const b = Buffer.from(expected);
  // timingSafeEqual throws on different lengths, so check that first
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * The visitor's IP address, for rate limiting. In order of trust:
 * 1. The dashboard's forwarded IP, only when it sends the shared secret
 * 2. X-Real-IP, which Railway's edge sets and overwrites on every request
 * 3. The direct connection (local development, no Railway edge)
 */
export function clientIp(req: Request, secret = config.DASHBOARD_PROXY_SECRET): string {
  const sentSecret = req.get(PROXY_SECRET_HEADER);
  if (secret && sentSecret && sameSecret(sentSecret, secret)) {
    const forwarded = req.get(CLIENT_IP_HEADER);
    if (forwarded && isIP(forwarded)) return forwarded;
  }

  const realIp = req.get('x-real-ip');
  if (realIp && isIP(realIp)) return realIp;

  return req.socket.remoteAddress ?? 'unknown';
}
