import { NextResponse, type NextRequest } from 'next/server';

// Headers the API trusts only together with the shared secret (see the API's clientIp)
const CLIENT_IP_HEADER = 'x-splitbeam-client-ip';
const PROXY_SECRET_HEADER = 'x-splitbeam-proxy-secret';

/**
 * Runs before /api/* is proxied to the API (the rewrites in next.config.mjs).
 * Through the proxy, the API would see this server's IP for every user,
 * so we pass the visitor's real IP on, signed with the shared secret.
 */
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);

  // Cloudflare rejects requests that already carry its own headers (Error 1000),
  // so cf-* headers must never travel on to the API
  for (const name of [...headers.keys()]) {
    if (name.startsWith('cf-')) headers.delete(name);
  }

  // Never pass on a copy of our own headers sent by the browser
  headers.delete(CLIENT_IP_HEADER);
  headers.delete(PROXY_SECRET_HEADER);

  // Railway's edge sets X-Real-IP to the visitor and overwrites any copy the browser sends
  const visitorIp = request.headers.get('x-real-ip');
  const secret = process.env.DASHBOARD_PROXY_SECRET;
  if (visitorIp && secret) {
    headers.set(CLIENT_IP_HEADER, visitorIp);
    headers.set(PROXY_SECRET_HEADER, secret);
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: '/api/:path*',
  // Node.js runtime, so process.env is read at runtime on our own server
  runtime: 'nodejs',
};
