import type { Request } from 'express';
import { describe, expect, it } from 'vitest';
import { clientIp } from '../src/lib/client-ip.ts';

const SECRET = 'a'.repeat(32);

// Just enough of an Express request for clientIp
function fakeRequest(headers: Record<string, string>, remoteAddress = '10.0.0.1') {
  return {
    get: (name: string) => headers[name.toLowerCase()],
    socket: { remoteAddress },
  } as unknown as Request;
}

describe('clientIp', () => {
  it("uses the dashboard's forwarded IP when the secret matches", () => {
    const req = fakeRequest({
      'x-splitbeam-client-ip': '203.0.113.7',
      'x-splitbeam-proxy-secret': SECRET,
      'x-real-ip': '198.51.100.1',
    });
    expect(clientIp(req, SECRET)).toBe('203.0.113.7');
  });

  it('ignores the forwarded IP with a wrong secret', () => {
    const req = fakeRequest({
      'x-splitbeam-client-ip': '203.0.113.7',
      'x-splitbeam-proxy-secret': 'b'.repeat(32),
      'x-real-ip': '198.51.100.1',
    });
    expect(clientIp(req, SECRET)).toBe('198.51.100.1');
  });

  it('ignores the forwarded IP when no secret is configured', () => {
    const req = fakeRequest({
      'x-splitbeam-client-ip': '203.0.113.7',
      'x-splitbeam-proxy-secret': SECRET,
      'x-real-ip': '198.51.100.1',
    });
    expect(clientIp(req, undefined)).toBe('198.51.100.1');
  });

  it('ignores values that are not IP addresses', () => {
    const req = fakeRequest({ 'x-real-ip': 'hello' });
    expect(clientIp(req, SECRET)).toBe('10.0.0.1');
  });

  it('falls back to the connection without Railway (local development)', () => {
    expect(clientIp(fakeRequest({}), SECRET)).toBe('10.0.0.1');
  });
});
