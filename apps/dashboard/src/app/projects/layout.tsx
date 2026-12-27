import { redirect } from 'next/navigation';
import { TopBar } from '@/components/TopBar';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ProjectsLayout({ children }: { children: React.ReactNode }) {
   const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar accountEmail={user.email} />
      <div className="flex flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
