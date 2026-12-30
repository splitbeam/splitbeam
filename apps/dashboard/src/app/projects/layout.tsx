import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ProjectsLayout({ children }: { children: React.ReactNode }) {
   const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    // No top bar: the logo and your account live in the project sidebar
    <div className="flex h-screen overflow-hidden">{children}</div>
  );
}
