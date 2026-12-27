import { notFound } from 'next/navigation';
import { ExperimentsTable, type ExperimentRow } from '@/components/ExperimentsTable';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type {Environment, ExperimentSummary } from '@/lib/types';
import { startBlockerMessages } from '@/lib/start-blockers';

export default async function ExperimentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
 const [project, { experiments }, { environments }] = await Promise.all([
  getProject(id),
  api<{ experiments: ExperimentSummary[] }>(`/projects/${id}/experiments`),
  api<{ environments: Environment[] }>(`/projects/${id}/environments`),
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
    startBlockers: startBlockerMessages(experiment.start_blockers),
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
      <ExperimentsTable projectId={id} experiments={rows} environments={environments} />
    </div>
  );
}