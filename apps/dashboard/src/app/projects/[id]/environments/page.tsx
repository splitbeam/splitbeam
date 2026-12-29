import { notFound } from 'next/navigation';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { api } from '@/lib/api';
import { getProject } from '@/lib/projects';
import type { Environment } from '@/lib/types';
import { EnvironmentActionsMenu } from '@/components/EnvironmentActionsMenu';
import { CopyKeyButton } from '@/components/CopyKeyButton';
import { CreateEnvironmentForm } from '@/components/CreateEnvironmentForm';

// Show only the start of the key, so it isn't fully visible on screen
function maskKey(key: string) {
  return `${key.slice(0, 8)}••••••••`;
}

export default async function EnvironmentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, { environments }] = await Promise.all([
    getProject(id),
    api<{ environments: Environment[] }>(`/projects/${id}/environments`),
  ]);
  if (!project) notFound();

  return (
    <div>
      <PageBreadcrumb
        items={[
          { label: 'Projects', href: '/projects' },
          { label: project.name, href: `/projects/${id}` },
          { label: 'Environments' },
        ]}
      />
      <div className="flex items-center justify-between">
  <h1 className="text-2xl font-semibold tracking-tight">Environments</h1>
  {project.role === 'admin' && <CreateEnvironmentForm projectId={id} />}
</div>
      <p className="mt-1 text-sm text-muted-foreground">
        Each environment has one API key. Use it in{' '}
        <code className="rounded bg-secondary px-1.5 py-0.5">@splitbeam/sdk</code> to fetch experiments and send events.
      </p>

      <div className="mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>API key</TableHead>
              <TableHead>Created</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {environments.map((env) => (
              <TableRow key={env.id}>
                <TableCell className="font-medium">{env.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <code className="rounded-md bg-secondary px-3 py-1.5 font-mono text-xs">
                      {env.api_key ? maskKey(env.api_key) : 'No active key'}
                    </code>
                    {env.api_key && <CopyKeyButton value={env.api_key} />}
                  </div>
                </TableCell>
                <TableCell>{env.created_at.slice(0, 10)}</TableCell>
                <TableCell className="text-right">
                  {project.role === 'admin' && (
                    <EnvironmentActionsMenu projectId={id} environmentId={env.id} environmentName={env.name} apiKey={env.api_key} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}