import { FlaskConical } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopySdkKeyButton } from '@/components/CopySdkKeyButton';
import { CreateExperimentDialog } from '@/components/CreateExperimentDialog';
import { NeedsAttention, type AttentionItem } from '@/components/overview/NeedsAttention';
import { RecentActivity } from '@/components/overview/RecentActivity';
import { RunningNow } from '@/components/overview/RunningNow';
import { describeActivity, type ActivityPerson } from '@/lib/activity';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getProject } from '@/lib/projects';
import { startBlockerMessages } from '@/lib/start-blockers';
import type { AuditLog, Environment, ExperimentListItem, Goal } from '@/lib/types';

export default async function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [project, { experiments }, { environments }, { goals }, { auditLogs }, { people }, user] = await Promise.all([
    getProject(id),
    api<{ experiments: ExperimentListItem[] }>(`/projects/${id}/experiments`),
    api<{ environments: Environment[] }>(`/projects/${id}/environments`),
    api<{ goals: Goal[] }>(`/projects/${id}/goals`),
    api<{ auditLogs: AuditLog[] }>(`/projects/${id}/audit-logs?limit=8`),
    api<{ people: ActivityPerson[] }>(`/projects/${id}/audit-logs/people`),
    getCurrentUser(),
  ]);
  if (!project) notFound();

  const base = `/projects/${id}`;
  // Production first: that's the key people paste into their live app
  const sdkKey = (environments.find((env) => env.name === 'production') ?? environments[0])?.api_key ?? null;

  const counts = { running: 0, draft: 0, stopped: 0 };
  for (const experiment of experiments) counts[experiment.status] += 1;

  // Drafts: blocked ones first (they need work), then the ones ready to start
  const drafts = experiments.filter((experiment) => experiment.status === 'draft');
  const attention: AttentionItem[] = [
    ...drafts
      .filter((experiment) => experiment.start_blockers.length > 0)
      .map((experiment) => ({
        kind: 'blocked' as const,
        title: `${experiment.name} can't start yet`,
        detail: startBlockerMessages(experiment.start_blockers).join(' '),
        href: `${base}/experiments/${experiment.id}`,
        action: 'Open',
      })),
    ...drafts
      .filter((experiment) => experiment.start_blockers.length === 0)
      .map((experiment) => ({
        kind: 'ready' as const,
        title: `${experiment.name} is ready to start`,
        detail: 'Variants, weights and a primary goal are set.',
        href: `${base}/experiments/${experiment.id}`,
        action: 'Open',
      })),
  ];

  const running = experiments
    .filter((experiment) => experiment.status === 'running')
    .map(({ id: experimentId, name, key, primary_goal_name }) => ({ id: experimentId, name, key, primaryGoal: primary_goal_name }));

  const lookup = {
    experiments: Object.fromEntries(experiments.map((experiment) => [experiment.id, experiment.name])),
    goals: Object.fromEntries(goals.map((goal) => [goal.id, goal.name])),
    people: Object.fromEntries(people.map((person) => [person.email, person.name])),
  };
  const activity = auditLogs.map((log) => describeActivity(log, base, lookup, user?.email ?? ''));

  return (
    // Full height, so a new project's empty state can sit in the middle of the space under the title
    <div className="flex min-h-full flex-col">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
          {experiments.length > 0 && (
            <p className="mt-1.5 flex flex-wrap items-center gap-3.5 text-sm text-muted-foreground">
              {STATUS_SUMMARY.map(({ status, label, dot }) => (
                <Link
                  key={status}
                  href={`${base}/experiments?status=${status}`}
                  className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
                >
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                  <span className="font-semibold text-foreground">{counts[status]}</span> {label}
                </Link>
              ))}
            </p>
          )}
        </div>
        {experiments.length > 0 && <CreateExperimentDialog projectId={id} environments={environments} />}
      </div>

      {experiments.length === 0 ? (
        // A new project: one clear next step instead of stat tiles that would all read 0.
        // No box: it's the only thing on the page, so it's centered in the free space.
        <section className="flex flex-1 flex-col items-center justify-center px-6 pb-16 pt-8 text-center">
          <span
            aria-hidden="true"
            className="mb-[18px] flex h-[48px] w-[48px] items-center justify-center rounded-xl bg-ring/[0.12] text-link"
          >
            <FlaskConical className="h-6 w-6" />
          </span>
          <h2 className="text-lg font-semibold">Run your first experiment</h2>
          <p className="mx-auto mt-2 max-w-[440px] text-base leading-relaxed text-muted-foreground">
            Split your traffic between two versions of a page and see which one wins. Your staging and production
            environments are ready.
          </p>
          <div className="mt-[22px] flex justify-center gap-2.5">
            <CreateExperimentDialog projectId={id} environments={environments} triggerLabel="Create experiment" />
            {sdkKey && <CopySdkKeyButton value={sdkKey} />}
          </div>
        </section>
      ) : (
        <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-5">
            {attention.length > 0 && <NeedsAttention items={attention} />}
            <RunningNow base={base} experiments={running} />
          </div>
          <RecentActivity lines={activity} allHref={`${base}/activity`} />
        </div>
      )}
    </div>
  );
}

const STATUS_SUMMARY = [
  { status: 'running', label: 'running', dot: 'bg-success' },
  { status: 'draft', label: 'draft', dot: 'bg-warning' },
  { status: 'stopped', label: 'stopped', dot: 'bg-neutral' },
] as const;
