import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// "/" has nothing of its own: signed in goes into the app, otherwise to sign in
export default async function RootPage() {
  const user = await getCurrentUser();
  redirect(user ? '/projects' : '/login');
}
