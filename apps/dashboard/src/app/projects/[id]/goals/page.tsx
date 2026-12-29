import { notFound } from 'next/navigation';
import { CopyKeyButton } from '@/components/CopyKeyButton';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { Goal } from '@/lib/types';
import { CreateGoalForm } from '@/components/CreateGoalForm';
import { GoalActionsMenu } from '@/components/GoalActionsMenu';

export default async function GoalsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [project, { goals }] = await Promise.all([
        getProject(id),
        api<{ goals: Goal[] }>(`/projects/${id}/goals`),
    ]);
    if (!project) notFound();

    return (
        <div>
            <PageBreadcrumb
                items={[
                    { label: 'Projects', href: '/projects' },
                    { label: project.name, href: `/projects/${id}` },
                    { label: 'Goals' },
                ]}
            />
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">Goals</h1>
                <CreateGoalForm projectId={id} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
                The conversions your app sends with{' '}
                <code className="rounded bg-secondary px-1.5 py-0.5">trackConversion()</code>. Experiments measure
                these. The key can&apos;t change once created, because your code uses it.
            </p>

            <div className="mt-6">
                {goals.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No goals yet.</p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Key</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {goals.map((goal) => (
                                <TableRow key={goal.id}>
                                    <TableCell className="font-medium">{goal.name}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <code className="rounded-md bg-secondary px-2 py-1 font-mono text-xs">{goal.key}</code>
                                            <CopyKeyButton value={goal.key} />
                                        </div>
                                    </TableCell>
                                    <TableCell>{goal.created_at.slice(0, 10)}</TableCell>
                                    <TableCell className="text-right">
  <GoalActionsMenu projectId={id} goalId={goal.id} goalName={goal.name} />
</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    );
}