import { notFound } from 'next/navigation';
import { ProjectSettings } from '@/components/ProjectSettings';
import { getProject } from '@/lib/projects';

export default async function ProjectSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Project settings for {project.name}.</p>
      <ProjectSettings projectId={id} projectName={project.name} isAdmin={project.role === 'admin'} />
    </div>
  );
}
