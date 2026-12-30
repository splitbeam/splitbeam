import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CreateProjectForm } from '@/components/CreateProjectForm';
import { Logo } from '@/components/Logo';
import { SignOutButton } from '@/components/SignOutButton';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { LAST_PROJECT_COOKIE } from '@/lib/last-project';
import type { ProjectSummary } from '@/lib/types';

export const dynamic = 'force-dynamic';

/**
 * Not a page you look at: it sends you into a project.
 * Login, signup, the logo and "after deleting a project" all point here.
 *   1. the project you opened last, if you can still see it
 *   2. otherwise your newest project (the API sorts newest first)
 *   3. no projects at all: the "Create a project" screen
 */
export default async function ProjectsPage() {
  const user = await getCurrentUser();
  // The projects layout already redirects logged-out users; this is a safety net.
  if (!user) return null;

  const [{ projects }, cookieStore] = await Promise.all([
    api<{ projects: ProjectSummary[] }>('/projects'),
    cookies(),
  ]);

  const lastId = cookieStore.get(LAST_PROJECT_COOKIE)?.value;
  // A stale cookie (deleted project, lost access, another user on this browser) just falls through
  const target = projects.find((project) => String(project.id) === lastId) ?? projects[0];
  if (target) redirect(`/projects/${target.id}`);

  return (
    <main className="flex flex-1 flex-col overflow-y-auto px-10 py-7">
      {/* No sidebar on this screen, so the logo and Sign out sit at the top */}
      <div className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-3.5 text-[13px] text-muted-foreground">
          {user.email}
          <SignOutButton />
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center py-12">
      <div className="w-full max-w-[420px]">
        <h1 className="text-[26px] font-semibold tracking-tight">Create a project</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          A project holds your experiments, goals and environments. Use one per site or app.
        </p>
        <div className="mt-7">
          <CreateProjectForm />
        </div>
      </div>
      </div>
    </main>
  );
}
