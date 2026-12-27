import { cache } from 'react';
import { api, ApiError } from './api';
import type { User } from './types';

/**
 * The logged-in user, or null if there's no valid session.
 * Asks the API once per request, however many components call it.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  try {
    const { user } = await api<{ user: User }>('/auth/me');
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});