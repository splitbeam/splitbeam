import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { ProjectSidebar } from '@/components/ProjectSidebar';
import { SetupGuide } from '@/components/SetupGuide';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getProject } from '@/lib/projects';
import { isSetupDone, setupGuideHiddenCookie, setupProgress } from '@/lib/setup-guide';
import type { Environment, ExperimentSummary, Goal, ProjectSummary } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // All requests go out together; none needs another's answer.
  const [project, { projects }, cookieStore, user] = await Promise.all([
    getProject(id),
    api<{ projects: ProjectSummary[] }>('/projects'),
    cookies(),
    getCurrentUser(), // cached: the projects layout already asked
  ]);
  if (!project || !user) notFound();

  // The setup guide: only fetched while it can still show
  let guide = null;
  if (!cookieStore.has(setupGuideHiddenCookie(id))) {
    const [{ goals }, { experiments }, { environments }] = await Promise.all([
      api<{ goals: Goal[] }>(`/projects/${id}/goals`),
      api<{ experiments: ExperimentSummary[] }>(`/projects/${id}/experiments`),
      api<{ environments: Environment[] }>(`/projects/${id}/environments`),
    ]);
    const progress = setupProgress(goals, experiments);
    if (!isSetupDone(progress)) guide = <SetupGuide projectId={id} environments={environments} progress={progress} />;
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <ProjectSidebar
        projectId={id}
        projectName={project.name}
        projects={projects.map((p) => ({ id: String(p.id), name: p.name }))}
        setupGuide={guide}
        user={{ name: user.name, email: user.email }}
      />
      <main className="flex-1 overflow-y-auto bg-background p-8">{children}</main>
    </div>
  );
}