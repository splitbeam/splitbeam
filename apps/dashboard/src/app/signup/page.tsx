'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthLayout } from '@/components/AuthLayout';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { ProductTour } from '@/components/auth/ProductTour';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useZodForm } from '@/hooks/useZodForm';
import { signupSchema } from '@/lib/validation/auth';

const inputClass = 'mt-2 h-[44px] px-3.5 text-[15px]';

export default function SignupPage() {
  const router = useRouter();
  const { register, handleSubmit, formState, assignServerErrors, watch } = useZodForm(signupSchema, {
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = formState;
  // Re-renders on every keystroke in the password field, so the meter stays live
  const password = watch('password') ?? '';
  const [redirecting, setRedirecting] = useState(false);
  const { run, pending, error } = useApiRequest();

  const onSubmit = handleSubmit(async (values) => {
    const body = await run(
      '/api/auth/signup',
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) },
      'Sign up failed',
      assignServerErrors
    );
    if (!body) return;

    setRedirecting(true);
    router.push('/projects');
    router.refresh();
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start running experiments in a few minutes."
      brandTitle={
        <>
          Your first experiment
          <br />
          in minutes.
        </>
      }
      brandText="Create an experiment, split your traffic, and read results with honest statistics."
      showcase={<ProductTour />}
      topLink={
        <>
          Already have an account?{' '}
          <a href="/login" className="font-medium text-link hover:underline">
            Sign in
          </a>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField id="signup-name" label="What should we call you?" errorLabel="Name" error={errors.name}>
          <Input autoComplete="name" placeholder="Your name" className={inputClass} {...register('name')} />
        </FormField>

        <FormField id="signup-email" label="Email" error={errors.email}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className={inputClass}
            {...register('email')}
          />
        </FormField>

        <div>
          <FormField id="signup-password" label="Password" error={errors.password}>
            <PasswordInput
              autoComplete="new-password"
              placeholder="Create a password"
              containerClassName="mt-2"
              className="h-[44px] px-3.5 pr-11 text-[15px]"
              {...register('password')}
            />
          </FormField>
          <PasswordStrength password={password} />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {/* Stays in the loading state through the redirect after a successful submit. */}
        <Button type="submit" loading={pending || redirecting} className="!mt-7 h-[44px] w-full text-[15px]">
          Get started
        </Button>
      </form>
    </AuthLayout>
  );
}
