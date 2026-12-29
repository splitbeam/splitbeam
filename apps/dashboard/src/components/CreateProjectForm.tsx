'use client';

import { useRouter } from 'next/navigation';
import { useState, type FC } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { PROJECT_NAME_MAX } from '@/lib/validation/limits';
import { createProjectSchema } from '@/lib/validation/project';

/** Full-page version of "New project", for when you have no projects yet */
export const CreateProjectForm: FC = () => {
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);
  const { register, handleSubmit, watch, formState, assignServerErrors } = useZodForm(createProjectSchema, {
    defaultValues: { name: '' },
  });
  const { errors } = formState;
  const { run, pending, error } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run<{ project: { id: number } }>(
      '/api/projects',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Failed to create project',
      assignServerErrors
    );
    if (!body) return;

    setRedirecting(true);
    router.push(`/projects/${body.project.id}`);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField
        id="first-project-name"
        label="Project name"
        error={errors.name}
        counter={{ value: watch('name'), max: PROJECT_NAME_MAX }}
      >
        <Input {...register('name')} placeholder="e.g. Shop A" autoFocus className="mt-2 h-[44px] px-3.5 text-[15px]" />
      </FormField>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {/* Stays loading through the redirect into the new project */}
      <Button type="submit" loading={pending || redirecting} className="h-[44px] w-full text-[15px]">
        Create project
      </Button>
    </form>
  );
};
