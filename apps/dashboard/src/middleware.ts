import { NextResponse, type NextRequest } from 'next/server';
import { LAST_PROJECT_COOKIE, LAST_PROJECT_MAX_AGE } from '@/lib/last-project';

// Headers the API trusts only together with the shared secret (see the API's clientIp)
const CLIENT_IP_HEADER = 'x-splitbeam-client-ip';
const PROXY_SECRET_HEADER = 'x-splitbeam-proxy-secret';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/api/')) return proxyHeaders(request);
  return rememberProject(request);
}

/**
 * On /projects/:id pages: remember which project this is, so /projects can
 * send you back to it next time. A server component can't set cookies while
 * it renders, but middleware can.
 */
function rememberProject(request: NextRequest) {
  const response = NextResponse.next();
  // <Link> prefetches a page before you click it; that isn't opening the project
  const isPrefetch =
    request.headers.get('next-router-prefetch') === '1' || request.headers.get('purpose') === 'prefetch';
  const projectId = request.nextUrl.pathname.split('/')[2]; // ['', 'projects', ':id', ...]
  if (!isPrefetch && projectId && /^\d+$/.test(projectId)) {
    response.cookies.set(LAST_PROJECT_COOKIE, projectId, {
      httpOnly: true, // only the server reads it
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: LAST_PROJECT_MAX_AGE,
    });
  }
  return response;
}

/**
 * Runs before /api/* is proxied to the API (the rewrites in next.config.mjs).
 * Through the proxy, the API would see this server's IP for every user,
 * so we pass the visitor's real IP on, signed with the shared secret.
 */
function proxyHeaders(request: NextRequest) {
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
  // /projects/:id and everything under it, but not /projects itself
  matcher: ['/api/:path*', '/projects/:id/:path*'],
  // Node.js runtime, so process.env is read at runtime on our own server
  runtime: 'nodejs',
};
