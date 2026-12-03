import { pool, withTransaction } from '../../db.ts';
import { writeAuditLog } from '../../lib/audit.ts';
import { constraintName, isForeignKeyViolation, isUniqueViolation } from '../../lib/db-errors.ts';
import { AppError } from '../../lib/errors.ts';
import { HttpStatus } from '../../lib/http-status.ts';

type User = { id: number; email: string };

function goalNotFound() {
  return new AppError(HttpStatus.NOT_FOUND, 'GOAL_NOT_FOUND', 'Goal not found');
}

export async function listGoals(projectId: number) {
  const { rows } = await pool.query(
    'SELECT id, key, name, created_at FROM goals WHERE project_id = $1 ORDER BY key',
    [projectId],
  );
  return rows;
}

export async function createGoal(user: User, projectId: number, input: { key: string; name: string }) {
  try {
    return await withTransaction(async (client) => {
      const { rows: [goal] } = await client.query(
        `INSERT INTO goals (project_id, key, name) VALUES ($1, $2, $3)
         RETURNING id, key, name, created_at`,
        [projectId, input.key, input.name],
      );

      await writeAuditLog(client, {
        projectId,
        user,
        action: 'create',
        entityType: 'goal',
        entityId: goal.id,
        after: { key: goal.key, name: goal.name },
      });

      return goal;
    });
  } catch (error) {
    if (isUniqueViolation(error) && constraintName(error) === 'goals_project_id_key_key') {
      throw new AppError(HttpStatus.CONFLICT, 'GOAL_EXISTS', 'A goal with this key already exists');
    }
    throw error;
  }
}

export async function renameGoal(user: User, projectId: number, goalId: number, name: string) {
  return withTransaction(async (client) => {
    const { rows: [current] } = await client.query(
      'SELECT name FROM goals WHERE id = $1 AND project_id = $2 FOR UPDATE',
      [goalId, projectId],
    );

    if (!current) throw goalNotFound();

    const { rows: [goal] } = await client.query(
      `UPDATE goals SET name = $2, updated_at = now()
       WHERE id = $1
       RETURNING id, key, name, created_at`,
      [goalId, name],
    );

    if (current.name !== name) {
      await writeAuditLog(client, {
        projectId,
        user,
        action: 'update',
        entityType: 'goal',
        entityId: goalId,
        before: { name: current.name },
        after: { name },
      });
    }

    return goal;
  });
}

export async function deleteGoal(user: User, projectId: number, goalId: number) {
  try {
    await withTransaction(async (client) => {
      const { rows: [goal] } = await client.query(
        `DELETE FROM goals WHERE id = $1 AND project_id = $2
         RETURNING id, key, name`,
        [goalId, projectId],
      );

      if (!goal) throw goalNotFound();

      await writeAuditLog(client, {
        projectId,
        user,
        action: 'delete',
        entityType: 'goal',
        entityId: goal.id,
        before: { key: goal.key, name: goal.name },
      });
    });
  } catch (error) {
    // NO ACTION foreign keys from experiment_goals and conversions
    if (isForeignKeyViolation(error)) {
      throw new AppError(HttpStatus.CONFLICT, 'GOAL_IN_USE', 'This goal is used by an experiment or has recorded conversions');
    }
    throw error;
  }
}
