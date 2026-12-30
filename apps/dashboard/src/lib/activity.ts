import type { TargetingOperator } from '@splitbeam/assignment-engine';
import { OPERATOR_LABELS } from './targeting-labels';
import type { AuditLog } from './types';

/** The Activity page's filter chips. Must match ACTIVITY_TYPES in the API. */
export const ACTIVITY_FILTERS = [
  { value: null, label: 'All' },
  { value: 'experiments', label: 'Experiments' },
  { value: 'goals', label: 'Goals' },
  { value: 'keys', label: 'Keys & environments' },
  { value: 'project', label: 'Project' },
] as const;

export type ActivityFilter = Exclude<(typeof ACTIVITY_FILTERS)[number]['value'], null>;

export function isActivityFilter(value: string | undefined): value is ActivityFilter {
  return ACTIVITY_FILTERS.some((filter) => filter.value === value);
}

export type ActivityKind = 'experiment' | 'goal' | 'key' | 'project';

export type ActivityLine = {
  id: number;
  /** "You" for the signed-in user, otherwise their name (or the part of the email before @) */
  actor: string;
  actorEmail: string | null;
  /** Their real name even when actor is "You", for the avatar's initials */
  actorName: string;
  verb: string;
  /** What it happened to, e.g. an experiment's name. Null when the log doesn't say. */
  target: string | null;
  href: string | null;
  kind: ActivityKind;
  /** Before/after lines for edits worth expanding (targeting, variants, goals, basics) */
  changes: { before: string[]; after: string[] } | null;
  at: string;
};

/** Someone who changed something in the project (GET /audit-logs/people) */
export type ActivityPerson = { email: string; name: string | null };

/** Names by id (and people by email). Plain objects, not Maps, so the server can pass them to client components. */
export type ActivityLookup = {
  experiments: Record<number, string>;
  goals: Record<number, string>;
  /** email → name. Optional: without it, the feed falls back to the email's first part. */
  people?: Record<string, string | null>;
};

/** "Ali Khan" when we know the name, otherwise "ali" from ali@x.com */
export function personName(email: string, lookup: ActivityLookup): string {
  return lookup.people?.[email] ?? email.split('@')[0];
}

const str = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value : null);
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value : []);

function targetingLines(rules: unknown): string[] {
  const lines = list(rules).map((rule) => {
    const label = OPERATOR_LABELS[rule.operator as TargetingOperator] ?? String(rule.operator);
    const value = Array.isArray(rule.value) ? rule.value.join(', ') : String(rule.value);
    return `${rule.attribute} ${label} ${value}`;
  });
  return lines.length ? lines : ['Everyone'];
}

function variantLines(variants: unknown): string[] {
  return list(variants).map((variant) => `${variant.name ?? variant.key} · ${variant.weight}%${variant.is_control ? ' (control)' : ''}`);
}

function goalLines(goals: unknown, lookup: ActivityLookup): string[] {
  const lines = list(goals).map((goal) => {
    const name = lookup.goals[Number(goal.goal_id)] ?? 'A deleted goal';
    return goal.is_primary ? `${name} (primary)` : name;
  });
  return lines.length ? lines : ['No goals'];
}

const BASICS: Record<string, string> = { name: 'Name', description: 'Description', folder_id: 'Folder' };
function basicsLines(values: Record<string, unknown>): string[] {
  return Object.entries(values)
    .filter(([field]) => field in BASICS)
    .map(([field, value]) => `${BASICS[field]}: ${value === null || value === '' ? '—' : field === 'folder_id' ? `#${value}` : value}`);
}

/**
 * Turns one audit log row into a sentence for the activity feeds.
 * The API stores what changed (before/after); this decides the wording.
 * Unknown shapes fall back to a plain "updated …", so a new kind of log
 * never breaks the feed.
 */
export function describeActivity(log: AuditLog, base: string, lookup: ActivityLookup, myEmail: string): ActivityLine {
  const before = log.before ?? {};
  const after = log.after ?? {};
  const actorName = log.user_email ? personName(log.user_email, lookup) : 'Someone';
  const actor = !log.user_email ? 'Someone' : log.user_email === myEmail ? 'You' : personName(log.user_email, lookup);
  const line = (
    kind: ActivityKind,
    verb: string,
    target: string | null,
    href: string | null = null,
    changes: ActivityLine['changes'] = null,
  ): ActivityLine => ({ id: log.id, actor, actorEmail: log.user_email, actorName, verb, target, href, kind, changes, at: log.created_at });

  switch (log.entity_type) {
    case 'experiment': {
      const id = log.entity_id;
      const known = id !== null ? lookup.experiments[id] : undefined;
      const name = known ?? str(after.name) ?? str(before.name) ?? 'an experiment';
      // Archived experiments aren't in the list, so there's nothing to link to
      const href = known ? `${base}/experiments/${id}` : null;
      const exp = (verb: string, changes: ActivityLine['changes'] = null) => line('experiment', verb, name, href, changes);

      if (log.action === 'create') return exp(after.duplicated_from ? 'duplicated an experiment as' : 'created');
      if ('status' in after) {
        if (after.status === 'running') return exp(before.status === 'stopped' ? 'restarted' : 'started');
        if (after.status === 'stopped') return exp('stopped');
      }
      if ('archived_at' in after) return exp('archived');
      if ('targeting' in after) {
        return exp('changed targeting on', { before: targetingLines(before.targeting), after: targetingLines(after.targeting) });
      }
      if ('variants' in after) {
        return exp('changed variants on', { before: variantLines(before.variants), after: variantLines(after.variants) });
      }
      if ('goals' in after) {
        return exp('changed goals on', { before: goalLines(before.goals, lookup), after: goalLines(after.goals, lookup) });
      }
      const changes = { before: basicsLines(before), after: basicsLines(after) };
      return exp('edited', changes.after.length ? changes : null);
    }
    case 'goal': {
      const name = str(after.name) ?? str(before.name) ?? (log.entity_id !== null ? lookup.goals[log.entity_id] ?? null : null);
      const href = `${base}/goals`;
      if (log.action === 'create') return line('goal', 'added the goal', name, href);
      if (log.action === 'delete') return line('goal', 'deleted the goal', name);
      if (str(before.name) && str(after.name)) return line('goal', `renamed the goal "${before.name}" to`, str(after.name), href);
      return line('goal', 'edited the goal', name, href);
    }
    case 'folder': {
      const name = str(after.name) ?? str(before.name);
      const verb = log.action === 'create' ? 'created the folder' : log.action === 'delete' ? 'deleted the folder' : 'renamed a folder to';
      return line('experiment', verb, name, `${base}/experiments`);
    }
    case 'project':
      if (log.action === 'create') return line('project', 'created the project', str(after.name));
      return line('project', 'renamed the project to', str(after.name), `${base}/settings`);
    case 'context_key': {
      const key = str(after.key) ?? str(before.key);
      return line('key', log.action === 'delete' ? 'deleted the context key' : 'added the context key', key, `${base}/context-keys`);
    }
    case 'environment': {
      const name = str(after.name) ?? str(before.name);
      return line('key', log.action === 'delete' ? 'deleted the environment' : 'added the environment', name, `${base}/environments`);
    }
    case 'api_key':
      return line('key', 'regenerated an SDK key', null, `${base}/environments`);
    default: {
      const verb = log.action === 'create' ? 'created' : log.action === 'delete' ? 'deleted' : 'updated';
      return line('project', `${verb} a ${log.entity_type.replace('_', ' ')}`, null);
    }
  }
}
