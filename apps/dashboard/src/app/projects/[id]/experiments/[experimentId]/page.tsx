import { notFound } from 'next/navigation';
import { ExperimentActionsMenu } from '@/components/ExperimentActionsMenu';
import { ExperimentStatusControl } from '@/components/ExperimentStatusControl';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { StatusIndicator } from '@/components/stats/StatusIndicator';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getExperiment } from '@/lib/experiments';
import { getProject } from '@/lib/projects';
import { BasicsCard } from '@/components/experiment-detail/BasicsCard';
import { VariantsCard } from '@/components/experiment-detail/VariantsCard';
import { TargetingCard } from '@/components/experiment-detail/TargetingCard';
import { api } from '@/lib/api';
import type { ContextKey, Goal } from '@/lib/types';
import { GoalsCard } from '@/components/experiment-detail/GoalsCard';

export default async function ExperimentDetailPage({
  params,
}: {
  params: Promise<{ id: string; experimentId: string }>;
}) {
  const { id: projectId, experimentId } = await params;
  const [project, experiment, { contextKeys }, { goals: projectGoals }] = await Promise.all([
    getProject(projectId),
    getExperiment(projectId, experimentId),
    api<{ contextKeys: ContextKey[] }>(`/projects/${projectId}/context-keys`),
    api<{ goals: Goal[] }>(`/projects/${projectId}/goals`),
  ]);
  if (!project || !experiment) notFound();

  // The editor still uses the old field names (label instead of name)
  const contextKeyOptions = contextKeys.map((k) => ({ id: String(k.id), key: k.key, label: k.name, type: k.type }));
  const labelByAttribute = Object.fromEntries(contextKeys.map((k) => [k.key, k.name || k.key]));


  if (!project || !experiment) notFound();

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: 'Projects', href: '/projects' },
          { label: project.name, href: `/projects/${projectId}` },
          { label: 'Experiments', href: `/projects/${projectId}/experiments` },
          { label: experiment.name },
        ]}
      />
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{experiment.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            <code className="text-xs text-muted-foreground">{experiment.key}</code>
            <span className="text-border">·</span>
            <StatusIndicator status={experiment.status} />
            {experiment.archived_at && <span className="text-xs text-muted-foreground">· Archived</span>}
          </div>
        </div>
        {!experiment.archived_at && (
          <div className="flex items-center gap-3">
            <ExperimentStatusControl
              variant="action"
              projectId={projectId}
              experimentId={experimentId}
              experimentName={experiment.name}
              status={experiment.status}
            />
            <ExperimentActionsMenu
              projectId={projectId}
              experimentId={experimentId}
              experimentKey={experiment.key}
              experimentName={experiment.name}
              status={experiment.status}
              redirectOnArchiveTo={`/projects/${projectId}/experiments`}
            />
          </div>
        )}
      </div>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {/* Basics, variants, targeting and goals cards come back in the next steps */}

          <BasicsCard
            projectId={projectId}
            experimentId={experimentId}
            name={experiment.name}
            description={experiment.description ?? ''}
          />

          <GoalsCard
            projectId={projectId}
            experimentId={experimentId}
            status={experiment.status}
            goals={experiment.goals}
            projectGoals={projectGoals}
          />

          <VariantsCard
            projectId={projectId}
            experimentId={experimentId}
            experimentKey={experiment.key}
            status={experiment.status}
            variants={[...experiment.variants]
              .sort((a, b) => Number(b.is_control) - Number(a.is_control)) // control first
              .map((variant) => ({ key: variant.key, label: variant.name, weight: variant.weight }))}
          />

          <TargetingCard
            projectId={projectId}
            experimentId={experimentId}
            status={experiment.status}
            targeting={experiment.targeting}
            contextKeys={contextKeyOptions}
            labelByAttribute={labelByAttribute}
          />


          <Card>
            <CardContent>
              <p className="mb-3 text-sm font-semibold">Experiment info</p>
              <dl className="divide-y divide-border text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="font-mono tabular-nums">{experiment.created_at.slice(0, 10)}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="font-mono tabular-nums">{experiment.updated_at.slice(0, 10)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results">
          <p className="text-sm text-muted-foreground">Results come back in a later step.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}