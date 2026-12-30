import { Router } from 'express';
import { parseQuery } from '../../lib/validate.ts';
import { requireProjectRole } from '../../middleware/require-project-role.ts';
import { listAuditLogsQuerySchema } from './audit-logs.schemas.ts';
import { listAuditLogPeople, listAuditLogs } from './audit-logs.service.ts';

export const auditLogsRouter = Router({ mergeParams: true });

auditLogsRouter.get('/', requireProjectRole('member'), async (req, res) => {
  const query = parseQuery(listAuditLogsQuerySchema, req.query);
  const result = await listAuditLogs(req.projectId!, query);
  res.json(result);
});

auditLogsRouter.get('/people', requireProjectRole('member'), async (req, res) => {
  const people = await listAuditLogPeople(req.projectId!);
  res.json({ people });
});
