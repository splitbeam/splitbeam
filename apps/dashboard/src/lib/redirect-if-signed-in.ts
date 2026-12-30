import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

/**
 * For the sign-in and sign-up pages: someone who already has a valid session
 * goes straight into the app instead.
 * This asks the API (not just "is there a cookie?"), so an expired cookie
 * can't bounce between /login and /projects forever.
 */
export async function redirectIfSignedIn() {
  const user = await getCurrentUser();
  if (user) redirect('/projects');
}
