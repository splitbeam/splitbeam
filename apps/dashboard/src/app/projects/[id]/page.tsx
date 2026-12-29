import { FlaskConical } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CopySdkKeyButton } from '@/components/CopySdkKeyButton';
import { CreateExperimentDialog } from '@/components/CreateExperimentDialog';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { Environment } from '@/lib/types';

export default async function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [project, { experiments }, { environments }, { contextKeys }] = await Promise.all([
    getProject(id),
    api<{ experiments: unknown[] }>(`/projects/${id}/experiments`),
    api<{ environments: Environment[] }>(`/projects/${id}/environments`),
    api<{ contextKeys: unknown[] }>(`/projects/${id}/context-keys`),
  ]);
  if (!project) notFound();

  const base = `/projects/${id}`;
  // Production first: that's the key people paste into their live app
  const sdkKey = (environments.find((env) => env.name === 'production') ?? environments[0])?.api_key ?? null;

  return (
    // Full height, so a new project's empty state can sit in the middle of the space under the title
    <div className="flex min-h-full flex-col">
      <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>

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
        <div className="mt-8 grid max-w-2xl grid-cols-3 gap-4">
          <StatCard label="Experiments" value={experiments.length} href={`${base}/experiments`} />
          <StatCard label="Environments" value={environments.length} href={`${base}/environments`} />
          <StatCard label="Context keys" value={contextKeys.length} href={`${base}/context-keys`} />
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Card className="p-5 hover:border-ring/40">
      <Link href={href}>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
        <div className="mt-1 text-sm text-muted-foreground">{label}</div>
      </Link>
    </Card>
  );
}
