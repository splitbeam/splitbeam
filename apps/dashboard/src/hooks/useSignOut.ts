'use client';

import { useRouter } from 'next/navigation';
import { useApiRequest } from '@/hooks/useApiRequest';

/** Ends the session, then goes to the sign-in page. Shared by the account menu and the "Create a project" screen. */
export function useSignOut() {
  const router = useRouter();
  const { run, pending, error } = useApiRequest();

  async function signOut() {
    const body = await run('/api/auth/logout', { method: 'POST' }, 'Failed to sign out');
    if (!body) return;
    router.push('/login');
    router.refresh();
  }

  return { signOut, pending, error };
}
