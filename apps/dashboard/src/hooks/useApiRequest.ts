'use client';

import { useState } from 'react';

type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

/** Turns the API's field errors into "field message" strings, the format the forms expect. */
function fieldErrors(details: unknown): string[] {
  if (!Array.isArray(details)) return [];
  return details
    .filter((d) => typeof d?.field === 'string' && typeof d?.message === 'string')
    .map((d) => `${d.field} ${d.message}`);
}

/** Claims the errors it can show elsewhere (e.g. under a form field) and
 * returns the rest, which become this hook's `errors`. */
type ErrorHandler = (errors: string[]) => string[];

type UseApiRequestResult = {
  run: <T = unknown>(input: RequestInfo, init: RequestInit, fallbackError: string, onErrors?: ErrorHandler) => Promise<T | null>;
  pending: boolean;
  errors: string[];
  error: string | null;
  clearErrors: () => void;
};

/**
 * Shared fetch-and-surface-errors shape for every admin mutation (create,
 * delete, revoke, rerandomize, logout): call `run`, get back the parsed JSON
 * body on success or `null` on failure with `error`/`errors` populated from
 * the API's `{ error }` / `{ errors }` response shape. Centralizing this
 * means every caller checks `res.ok` and surfaces a message the same way,
 * instead of each component re-implementing (or forgetting to implement) it.
 */
export function useApiRequest(): UseApiRequestResult {
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function run<T = unknown>(
    input: RequestInfo,
    init: RequestInit,
    fallbackError: string,
    onErrors: ErrorHandler = (unhandled) => unhandled
  ): Promise<T | null> {
    setPending(true);
    setErrors([]);

    const res = await fetch(input, init);
    const body = await res.json().catch(() => ({}));

      if (!res.ok) {
      const { error: apiError } = body as ApiErrorBody;
      const fields = fieldErrors(apiError?.details);
      setErrors(onErrors(fields.length > 0 ? fields : [apiError?.message ?? fallbackError]));
      setPending(false);
      return null;
    }

    setPending(false);
    return body as T;
  }

  return { run, pending, errors, error: errors[0] ?? null, clearErrors: () => setErrors([]) };
}
