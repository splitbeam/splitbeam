import { pool } from '../../db.ts';
import { ACTIVITY_TYPES, type ListAuditLogsQuery } from './audit-logs.schemas.ts';

export async function listAuditLogs(projectId: number, { cursor, limit, type, user }: ListAuditLogsQuery) {
  // Each filter is "NULL means no filter", so one query covers every combination
  const entityTypes = type ? [...ACTIVITY_TYPES[type]] : null;

  const { rows } = await pool.query(
    `SELECT id, user_email, action, entity_type, entity_id, before, after, created_at
     FROM audit_logs
     WHERE project_id = $1
       AND ($2::bigint IS NULL OR id < $2)
       AND ($4::log_entity[] IS NULL OR entity_type = ANY($4))
       AND ($5::text IS NULL OR user_email = $5)
     ORDER BY id DESC
     LIMIT $3`,
    [projectId, cursor ?? null, limit + 1, entityTypes, user ?? null],
  );

  const hasMore = rows.length > limit;
  const auditLogs = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? auditLogs[auditLogs.length - 1].id : null;

  return { auditLogs, nextCursor };
}

export type AuditLogPerson = { email: string; name: string | null };

/**
 * Everyone who has changed something in the project, for the "Everyone" filter.
 * Logs only keep the email, so the name comes from users. LEFT JOIN: a deleted
 * account still shows up, just without a name.
 */
export async function listAuditLogPeople(projectId: number): Promise<AuditLogPerson[]> {
  const { rows } = await pool.query<AuditLogPerson>(
    `SELECT people.email, users.name
     FROM (
       SELECT DISTINCT user_email AS email
       FROM audit_logs
       WHERE project_id = $1 AND user_email IS NOT NULL
     ) AS people
     LEFT JOIN users ON users.email = people.email
     ORDER BY COALESCE(users.name, people.email)`,
    [projectId],
  );
  return rows;
}
