import { Router } from 'express';
import { AppError } from '../../lib/errors.ts';
import { HttpStatus } from '../../lib/http-status.ts';
import { parseId } from '../../lib/params.ts';
import { parseBody } from '../../lib/validate.ts';
import { requireProjectRole } from '../../middleware/require-project-role.ts';
import { createGoalSchema, renameGoalSchema } from './goals.schemas.ts';
import { createGoal, deleteGoal, listGoals, renameGoal } from './goals.service.ts';

export const goalsRouter = Router({ mergeParams: true });

function goalIdFrom(raw: unknown) {
  const id = parseId(raw);
  if (!id) throw new AppError(HttpStatus.NOT_FOUND, 'GOAL_NOT_FOUND', 'Goal not found');
  return id;
}

goalsRouter.get('/', requireProjectRole('member'), async (req, res) => {
  const goals = await listGoals(req.projectId!);
  res.json({ goals });
});

goalsRouter.post('/', requireProjectRole('member'), async (req, res) => {
  const input = parseBody(createGoalSchema, req.body);
  const goal = await createGoal(req.user!, req.projectId!, input);
  res.status(HttpStatus.CREATED).json({ goal });
});

goalsRouter.patch('/:goalId', requireProjectRole('member'), async (req, res) => {
  const goalId = goalIdFrom(req.params.goalId);
  const { name } = parseBody(renameGoalSchema, req.body);
  const goal = await renameGoal(req.user!, req.projectId!, goalId, name);
  res.json({ goal });
});

goalsRouter.delete('/:goalId', requireProjectRole('member'), async (req, res) => {
  const goalId = goalIdFrom(req.params.goalId);
  await deleteGoal(req.user!, req.projectId!, goalId);
  res.status(HttpStatus.NO_CONTENT).end();
});
