import { notFound } from 'next/navigation';
import { ProjectSidebar } from '@/components/ProjectSidebar';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { ProjectSummary } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Both requests go out together; neither needs the other's answer.
  const [project, { projects }] = await Promise.all([
    getProject(id),
    api<{ projects: ProjectSummary[] }>('/projects'),
  ]);
  if (!project) notFound();

  return (
    <div className="flex flex-1 overflow-hidden">
      <ProjectSidebar
        projectId={id}
        projectName={project.name}
        projects={projects.map((p) => ({ id: String(p.id), name: p.name }))}
      />
      <main className="flex-1 overflow-y-auto bg-background p-8">{children}</main>
    </div>
  );
}