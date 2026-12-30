import { notFound } from 'next/navigation';
import { ActivityFeed } from '@/components/activity/ActivityFeed';
import { ActivityFilters } from '@/components/activity/ActivityFilters';
import { isActivityFilter, type ActivityLookup, type ActivityPerson } from '@/lib/activity';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { getProject } from '@/lib/projects';
import type { AuditLog, ExperimentListItem, Goal } from '@/lib/types';

export default async function ActivityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string; user?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  // Unknown values fall back to "no filter" instead of an API error
  const type = isActivityFilter(query.type) ? query.type : null;
  const user = query.user?.includes('@') ? query.user : null;

  const filters = new URLSearchParams({ limit: '20' });
  if (type) filters.set('type', type);
  if (user) filters.set('user', user);

  const [project, { auditLogs, nextCursor }, { people }, { experiments }, { goals }, me] = await Promise.all([
    getProject(id),
    api<{ auditLogs: AuditLog[]; nextCursor: number | null }>(`/projects/${id}/audit-logs?${filters}`),
    api<{ people: ActivityPerson[] }>(`/projects/${id}/audit-logs/people`),
    api<{ experiments: ExperimentListItem[] }>(`/projects/${id}/experiments`),
    api<{ goals: Goal[] }>(`/projects/${id}/goals`),
    getCurrentUser(),
  ]);
  if (!project) notFound();

  // Logs store ids; these turn them back into today's names
  const lookup: ActivityLookup = {
    experiments: Object.fromEntries(experiments.map((experiment) => [experiment.id, experiment.name])),
    goals: Object.fromEntries(goals.map((goal) => [goal.id, goal.name])),
    people: Object.fromEntries(people.map((person) => [person.email, person.name])),
  };
  const myEmail = me?.email ?? '';

  return (
    <div className="max-w-[1024px]">
      <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
      <p className="mt-1 text-sm text-muted-foreground">Every change made in {project.name}, newest first.</p>

      <ActivityFilters base={`/projects/${id}`} type={type} user={user} people={people} myEmail={myEmail} />
      <ActivityFeed
        key={`${type}-${user}`}
        projectId={id}
        initialLogs={auditLogs}
        initialCursor={nextCursor}
        type={type}
        user={user}
        lookup={lookup}
        myEmail={myEmail}
      />
    </div>
  );
}
