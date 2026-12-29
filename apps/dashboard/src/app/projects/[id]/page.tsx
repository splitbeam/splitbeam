import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';

export default async function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [project, { experiments }, { environments }, { contextKeys }] = await Promise.all([
    getProject(id),
    api<{ experiments: unknown[] }>(`/projects/${id}/experiments`),
    api<{ environments: unknown[] }>(`/projects/${id}/environments`),
    api<{ contextKeys: unknown[] }>(`/projects/${id}/context-keys`),
  ]);
  if (!project) notFound();

  return (
    <div>
      <PageBreadcrumb items={[{ label: 'Projects', href: '/projects' }, { label: project.name }]} />
      <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>

      <div className="mt-8 grid max-w-2xl grid-cols-3 gap-4">
        <StatCard label="Experiments" value={experiments.length} href={`/projects/${id}/experiments`} />
        <StatCard label="Environments" value={environments.length} href={`/projects/${id}/environments`} />
        <StatCard label="Context keys" value={contextKeys.length} href={`/projects/${id}/context-keys`} />
      </div>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Card className="p-5 hover:border-ring/40">
      <Link href={href}>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
        <div className="mt-1 text-sm text-muted-foreground">{label}</div>
      </Link>
    </Card>
  );
}