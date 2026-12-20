import { cookies } from 'next/headers';

const API_URL = process.env.API_URL;

/** An error response from the API, with its status and error code. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Calls the Splitbeam API from a server component or server action,
 * forwarding the browser's cookies so the API sees the same session.
 */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const cookieHeader = (await cookies()).toString();

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      cookie: cookieHeader,
      ...init?.headers,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      res.status,
      body?.error?.code ?? 'UNKNOWN_ERROR',
      body?.error?.message ?? res.statusText,
    );
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}