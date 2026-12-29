import { notFound } from 'next/navigation';
import { ExperimentActionsMenu } from '@/components/ExperimentActionsMenu';
import { ExperimentStatusControl } from '@/components/ExperimentStatusControl';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { StatusIndicator } from '@/components/stats/StatusIndicator';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getProject } from '@/lib/projects';
import { BasicsCard } from '@/components/experiment-detail/BasicsCard';
import { VariantsCard } from '@/components/experiment-detail/VariantsCard';
import { TargetingCard } from '@/components/experiment-detail/TargetingCard';
import { api } from '@/lib/api';
import type { ContextKey, Goal } from '@/lib/types';
import { GoalsCard } from '@/components/experiment-detail/GoalsCard';
import { getExperiment, getResults } from '@/lib/experiments';
import { DiagnosticsBanner } from '@/components/experiment-detail/DiagnosticsBanner';
import { ObservedSplitBar } from '@/components/experiment-detail/ObservedSplitBar';
import { StatRow } from '@/components/experiment-detail/StatRow';
import { VariantResultsChart } from '@/components/stats/VariantResultsChart';
import { VariantResultsTable } from '@/components/stats/VariantResultsTable';
import { checkSampleRatioMismatch } from '@/lib/srm';
import { sampleProgress, toAnalysis } from '@/lib/stats-format';
import { startBlockerMessages } from '@/lib/start-blockers';

export default async function ExperimentDetailPage({
  params,
}: {
  params: Promise<{ id: string; experimentId: string }>;
}) {
  const { id: projectId, experimentId } = await params;
  const [project, experiment, { contextKeys }, { goals: projectGoals },results] = await Promise.all([
    getProject(projectId),
    getExperiment(projectId, experimentId),
    api<{ contextKeys: ContextKey[] }>(`/projects/${projectId}/context-keys`),
    api<{ goals: Goal[] }>(`/projects/${projectId}/goals`),
    getResults(projectId, experimentId),
  ]);
  if (!project || !experiment) notFound();

  // The editor still uses the old field names (label instead of name)
  const contextKeyOptions = contextKeys.map((k) => ({ id: String(k.id), key: k.key, label: k.name, type: k.type }));
  const labelByAttribute = Object.fromEntries(contextKeys.map((k) => [k.key, k.name || k.key]));

  // --- Results ---
const analysis = results ? toAnalysis(results.variants) : null;
const controlKey = experiment.variants.find((variant) => variant.is_control)?.key;
const labelByKey = Object.fromEntries(experiment.variants.map((variant) => [variant.key, variant.name]));
const variantLabels = experiment.variants.map((variant) => ({ key: variant.key, label: variant.name }));

const observedVisitors = Object.fromEntries((results?.variants ?? []).map((variant) => [variant.key, variant.visitors]));
const totalVisitors = Object.values(observedVisitors).reduce((sum, count) => sum + count, 0);

// Expected split (weights) vs observed split (visitors)
const srm = checkSampleRatioMismatch(
  experiment.variants.map((variant) => ({ key: variant.key, weight: variant.weight })),
  observedVisitors,
);
const progress = analysis ? sampleProgress(analysis, controlKey) : null;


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
          <h1 className="text-2xl font-semibold tracking-tight">{experiment.name}</h1>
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
              startBlockers={startBlockerMessages(experiment.start_blockers)}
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
              <p className="mb-3 text-lg font-semibold">Experiment info</p>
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
  {!results ? (
    <p className="text-sm text-muted-foreground">
      Choose a primary goal in the Overview tab to see results.
    </p>
  ) : (
    <>
      <StatRow
        totalVisitors={totalVisitors}
        sampleProgressPercent={progress?.percent ?? null}
        dailyVisitorRate={null} // needs a start date, which the API doesn't store yet
        diagnosticsCount={srm?.isMismatched ? 1 : 0}
      />

      {srm?.isMismatched && <DiagnosticsBanner srm={srm} variantLabelByKey={labelByKey} />}

      {totalVisitors === 0 ? (
        <p className="text-sm text-muted-foreground">No exposures logged yet.</p>
      ) : (
        <>
          <Card>
            <CardContent>
              <p className="mb-1 text-lg font-semibold">Results · {results.goal.name}</p>
              <p className="mb-5 text-xs text-muted-foreground">Conversion rate with 95% confidence interval</p>
              <VariantResultsChart
                results={analysis!.results}
                statsByVariant={analysis!.statsByVariant}
                labelByKey={labelByKey}
                baselineKey={controlKey}
              />
              <div className="my-6 border-t border-border" />
              <VariantResultsTable
                results={analysis!.results}
                statsByVariant={analysis!.statsByVariant}
                labelByKey={labelByKey}
                baselineKey={controlKey}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="mb-3 text-lg font-semibold">Observed traffic split</p>
              <ObservedSplitBar
                variants={variantLabels}
                observedVisitors={observedVisitors}
                isMismatched={srm?.isMismatched ?? false}
              />
            </CardContent>
          </Card>
        </>
      )}
    </>
  )}
</TabsContent>
      </Tabs>
    </div>
  );
}