import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExperimentActionsMenu } from '@/components/ExperimentActionsMenu';
import { ExperimentStatusControl } from '@/components/ExperimentStatusControl';
import { CopyKeyButton } from '@/components/CopyKeyButton';
import { StatusIndicator } from '@/components/stats/StatusIndicator';
import { Button } from '@/components/ui/button';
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
import { DateTime } from '@/components/ui/date-time';
import { checkSampleRatioMismatch } from '@/lib/srm';
import { sampleProgress, toAnalysis } from '@/lib/stats-format';
import { startBlockerMessages } from '@/lib/start-blockers';

export default async function ExperimentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; experimentId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ id: projectId, experimentId }, { tab }] = await Promise.all([params, searchParams]);
  // ?tab=results opens the Results tab (Overview's "View results" links here)
  const initialTab = tab === 'results' ? 'results' : 'overview';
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-[12px]">
            {/* Same ghost style as the ⋮ menu on the right, so the header's two icon buttons match */}
            <Button asChild variant="ghost" size="icon" className="h-[32px] w-[32px] shrink-0 text-muted-foreground hover:text-foreground">
              <Link href={`/projects/${projectId}/experiments`} aria-label="Back to experiments">
                <ArrowLeft className="!size-[18px]" aria-hidden="true" />
              </Link>
            </Button>
            <h1 className="text-2xl font-semibold tracking-tight">{experiment.name}</h1>
          </div>
          {/* 44px = the 32px back button + its 12px gap, so this lines up with the title */}
          <div className="ml-[44px] mt-1 flex items-center gap-2">
            {/* Hovering the key shows a copy button */}
            <span className="group -ml-1.5 inline-flex items-center gap-0.5 rounded-md py-0.5 pl-1.5 pr-0.5 transition-colors focus-within:bg-foreground/[0.05] hover:bg-foreground/[0.05]">
              <code className="text-xs text-muted-foreground">{experiment.key}</code>
              <CopyKeyButton value={experiment.key} hoverOnly />
            </span>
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

      <Tabs defaultValue={initialTab} className="mt-6">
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
                  <dd className="tabular-nums"><DateTime value={experiment.created_at} withTime /></dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="tabular-nums"><DateTime value={experiment.updated_at} withTime /></dd>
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