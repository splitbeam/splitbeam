'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthLayout } from '@/components/AuthLayout';
import { ResultsCard, TrafficSplitChip } from '@/components/auth/showcase-cards';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { loginSchema } from '@/lib/validation/auth';

export default function LoginPage() {
  const router = useRouter();
  const { register, handleSubmit, formState, assignServerErrors } = useZodForm(loginSchema, {
    defaultValues: { email: '', password: '' },
  });
  const { errors } = formState;
  const [redirecting, setRedirecting] = useState(false);
  const { run, pending, error } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      '/api/auth/login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Sign in failed',
      assignServerErrors
    );
    if (!body) return;

    setRedirecting(true);
    router.push('/projects');
    router.refresh();
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your splitbeam account."
      brandTitle={
        <>
          Split your traffic.
          <br />
          Ship what wins.
        </>
      }
      brandText="Server-side A/B testing with honest statistics: assign users, track conversions and read results you can trust."
      showcase={
        // The bars grow in once on load (see sb-grow in globals.css), then stay still
        <div className="relative mb-[66px] max-w-[460px]">
          <ResultsCard animate />
          <div className="absolute -bottom-[66px] -right-5">
            <TrafficSplitChip />
          </div>
        </div>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField id="login-email" label="Email" error={errors.email}>
          <Input type="email" autoComplete="email" placeholder="you@company.com" className="mt-2 h-[44px] px-3.5 text-[15px]" {...register('email')} />
        </FormField>
        <FormField id="login-password" label="Password" error={errors.password}>
          <PasswordInput autoComplete="current-password" placeholder="Your password" containerClassName="mt-2" className="h-[44px] px-3.5 pr-11 text-[15px]" {...register('password')} />
        </FormField>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {/* Stays in the loading state through the redirect after a successful submit. */}
        <Button type="submit" loading={pending || redirecting} className="h-[44px] w-full text-[15px]">
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-center text-[14px] text-muted-foreground">
        New to splitbeam?{' '}
        <a href="/signup" className="font-medium text-link hover:underline">
          Create an account
        </a>
      </p>
    </AuthLayout>
  );
}
