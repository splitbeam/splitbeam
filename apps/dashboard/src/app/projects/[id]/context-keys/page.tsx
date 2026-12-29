import { notFound } from 'next/navigation';
import { ContextKeysTable } from '@/components/ContextKeysTable';
import { CreateContextKeyForm } from '@/components/CreateContextKeyForm';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { ContextKey } from '@/lib/types';

export default async function ContextKeysPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, { contextKeys }] = await Promise.all([
    getProject(id),
    api<{ contextKeys: ContextKey[] }>(`/projects/${id}/context-keys`),
  ]);
  if (!project) notFound();
  const projectName = project.name;

  // The table component still uses its old field names
  const rows = contextKeys.map((k) => ({ id: String(k.id), key: k.key, label: k.name, type: k.type }));

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: 'Projects', href: '/projects' },
          { label: projectName, href: `/projects/${id}` },
          { label: 'Context keys' },
        ]}
      />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Context keys</h1>
        <CreateContextKeyForm projectId={id} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        The attribute names your app&apos;s SDK integration actually sends (e.g.{' '}
        <code className="rounded bg-secondary px-1.5 py-0.5">page</code>,{' '}
        <code className="rounded bg-secondary px-1.5 py-0.5">device</code>). Only registered keys can be
        used in an experiment&apos;s targeting rules.
      </p>

      <div className="mt-6">
        <ContextKeysTable projectId={id} contextKeys={rows} />
      </div>
    </div>
  );
}
