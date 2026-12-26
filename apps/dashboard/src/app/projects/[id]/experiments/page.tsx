import { notFound } from 'next/navigation';
import { ExperimentsTable, type ExperimentRow } from '@/components/ExperimentsTable';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { ExperimentSummary } from '@/lib/types';

export default async function ExperimentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, { experiments }] = await Promise.all([
    getProject(id),
    api<{ experiments: ExperimentSummary[] }>(`/projects/${id}/experiments`),
  ]);
  if (!project) notFound();

  const rows: ExperimentRow[] = experiments.map((experiment) => ({
    id: String(experiment.id),
    key: experiment.key,
    name: experiment.name,
    status: experiment.status,
    createdAt: experiment.created_at,
    // Placeholders: the list API doesn't return these yet.
    // Results per experiment need a batch endpoint (avoids N+1 calls).
    conversionEvent: null,
    result: { label: 'No data', tone: 'no-data' },
    seed: 0,
  }));

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: 'Projects', href: '/projects' },
          { label: project.name, href: `/projects/${id}` },
          { label: 'Experiments' },
        ]}
      />
      <ExperimentsTable projectId={id} experiments={rows} />
    </div>
  );
}