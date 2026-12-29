import Link from 'next/link';
import { FlaskConical, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import type { ProjectSummary } from '@/lib/types';
import { NewProjectDialog } from '@/components/NewProjectDialog';
import { ProjectCardMenu } from '@/components/ProjectCardMenu';
import { DateTime } from '@/components/ui/date-time';
import { getAvatarColor, getInitials } from '@/lib/avatar-color';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  // The projects layout already redirects logged-out users; this is a safety net.
  if (!user) return null;

  const { projects } = await api<{ projects: ProjectSummary[] }>('/projects');


  return (
    <main className="mx-auto w-full max-w-5xl overflow-y-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {projects.length} project{projects.length === 1 ? '' : 's'}
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-16 text-center">
          <p className="mb-4 text-sm text-muted-foreground">No projects yet.</p>
          <div className="flex justify-center">
            <NewProjectDialog />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group relative flex min-h-[132px] flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-ring/40"
            >
              <ProjectCardMenu projectId={String(project.id)} projectName={project.name} />

              <Link href={`/projects/${project.id}`} className="flex flex-1 flex-col">
                <div className="flex items-center gap-3 pr-16">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white',
                      getAvatarColor(String(project.id))
                    )}
                  >
                    {getInitials(project.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{project.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      Created <DateTime value={project.created_at} />
                    </div>
                  </div>
                </div>

                <div className="mt-auto flex gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span className="font-medium text-foreground">{project.experiment_count}</span> experiment
                    {project.experiment_count === 1 ? '' : 's'}
                  </span>
                  <span className="flex items-center gap-1.5 capitalize">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {project.role}
                  </span>
                </div>
              </Link>
            </div>
          ))}

          <NewProjectDialog />
        </div>
      )}
    </main>
  );
}
