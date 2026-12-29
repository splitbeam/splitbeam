'use client';

import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { LockedEditButton } from '@/components/experiment-detail/LockedEditButton';
import { MultiSelect } from '@/components/MultiSelect';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApiRequest } from '@/hooks/useApiRequest';
import type { ExperimentGoal, ExperimentStatus, Goal } from '@/lib/types';

export function GoalsCard({
    projectId,
    experimentId,
    status,
    goals,
    projectGoals,
}: {
    projectId: string;
    experimentId: string;
    status: ExperimentStatus;
    goals: ExperimentGoal[]; // the goals this experiment uses
    projectGoals: Goal[]; // every goal in the project, to choose from
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    // Strings, because Select and MultiSelect work with strings
    const [primaryId, setPrimaryId] = useState('');
    const [secondaryIds, setSecondaryIds] = useState<string[]>([]);
    const { run, pending, error, clearErrors } = useApiRequest();
    const editable = status === 'draft'; // same rule as the API

    const primaryGoal = goals.find((goal) => goal.is_primary);
    const secondaryGoals = goals.filter((goal) => !goal.is_primary);

    // Derived: the secondary list never offers the current primary goal
    const secondaryOptions = projectGoals
        .filter((goal) => String(goal.id) !== primaryId)
        .map((goal) => ({ value: String(goal.id), label: goal.name, hint: goal.key }));

    function handleOpenChange(next: boolean) {
        setOpen(next);
        if (next) {
            // Start from what's saved every time the dialog opens
            setPrimaryId(primaryGoal ? String(primaryGoal.id) : '');
            setSecondaryIds(secondaryGoals.map((goal) => String(goal.id)));
            clearErrors();
        }
    }

    function handlePrimaryChange(nextPrimaryId: string) {
        setPrimaryId(nextPrimaryId);
        // A goal can't be primary and secondary at the same time
        setSecondaryIds((ids) => ids.filter((id) => id !== nextPrimaryId));
    }

    const needsPrimary = secondaryIds.length > 0 && !primaryId;

    async function handleSave(event: FormEvent) {
        event.preventDefault();
        const payload = primaryId
            ? [
                { goalId: Number(primaryId), isPrimary: true },
                ...secondaryIds.map((id) => ({ goalId: Number(id), isPrimary: false })),
            ]
            : [];

        const body = await run(
            `/api/projects/${projectId}/experiments/${experimentId}/goals`,
            { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ goals: payload }) },
            'Failed to save goals'
        );
        if (!body) return;
        setOpen(false);
        router.refresh();
    }

    return (
        <Card>
            <CardContent>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="mb-1 text-lg font-semibold">Goals</p>
                        <p className="mb-4 text-xs text-muted-foreground">
                            What this experiment measures. The primary goal decides the result.
                        </p>
                    </div>
                    {editable ? (
                        <Dialog open={open} onOpenChange={handleOpenChange}>
                            <DialogTrigger asChild>
                                <Button type="button" variant="ghost" size="icon" aria-label="Edit goals">
                                    <Pencil />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="flex max-h-[85vh] w-full max-w-4xl flex-col gap-0 overflow-hidden border-border bg-card p-0">
                                <DialogHeader className="shrink-0 border-b border-border px-10 py-6">
                                    <DialogTitle>Edit goals</DialogTitle>
                                </DialogHeader>

                                <form onSubmit={handleSave}>
                                    <div className="space-y-6 px-10 py-6">
                                        {projectGoals.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">This project has no goals yet.</p>
                                        ) : (
                                            <>
                                                <div className="space-y-2">
                                                    <Label>Primary goal</Label>
                                                    <Select value={primaryId} onValueChange={handlePrimaryChange}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Choose the primary goal" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {projectGoals.map((goal) => (
                                                                <SelectItem key={goal.id} value={String(goal.id)}>
                                                                    {goal.name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <p className="text-xs text-muted-foreground">Decides whether the experiment wins.</p>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label>Secondary goals</Label>
                                                    <MultiSelect
                                                        options={secondaryOptions}
                                                        value={secondaryIds}
                                                        onChange={setSecondaryIds}
                                                        placeholder="Optional"
                                                    />
                                                    <p className="text-xs text-muted-foreground">Tracked too, but don&apos;t decide the result.</p>
                                                </div>
                                            </>
                                        )}

                                        {needsPrimary && <p className="text-sm text-destructive">Choose a primary goal first.</p>}
                                        {error && <p className="text-sm text-destructive">{error}</p>}
                                    </div>

                                    <DialogFooter className="shrink-0 flex-row items-center justify-end gap-3 border-t border-border px-10 py-6">                    <DialogClose asChild>
                                        <Button type="button" variant="ghost">
                                            Cancel
                                        </Button>
                                    </DialogClose>
                                        <Button type="submit" disabled={needsPrimary} loading={pending}>
                                            Save goals
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    ) : (
                        <LockedEditButton
                            label="Edit goals"
                            title="Goals can't change after the experiment starts"
                            detail="Results are measured against them, so they stay fixed."
                        />
                    )}
                </div>

                {goals.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No goals yet. Add a primary goal before starting.</p>
                ) : (
                    <dl className="space-y-2 text-sm">
                        <div className="flex gap-3">
                            <dt className="w-24 shrink-0 text-muted-foreground">Primary</dt>
                            <dd>{primaryGoal ? primaryGoal.name : '—'}</dd>
                        </div>
                        <div className="flex gap-3">
                            <dt className="w-24 shrink-0 text-muted-foreground">Secondary</dt>
                            <dd>{secondaryGoals.length > 0 ? secondaryGoals.map((goal) => goal.name).join(', ') : '—'}</dd>
                        </div>
                    </dl>
                )}
            </CardContent>
        </Card>
    );
}