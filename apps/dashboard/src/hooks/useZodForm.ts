'use client';

import { useForm, type Path, type UseFormProps, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { zodResolver } from '@/lib/validation/zod-resolver';

type ObjectSchema = z.ZodObject<z.ZodRawShape>;

type UseZodFormResult<S extends ObjectSchema> = UseFormReturn<z.input<S>, unknown, z.output<S>> & {
  /** Moves API errors that name a field (e.g. "name is already used…") onto
   * that field; returns the rest for the form-level message. */
  assignServerErrors: (errors: string[]) => string[];
};

/**
 * When errors show up:
 * - Leaving a field checks it only if the user changed it, so tabbing past an
 *   empty field (or cancelling a dialog with an autofocused input) shows nothing.
 * - Once a field shows an error, it re-checks on every keystroke so the error
 *   clears as soon as it's fixed.
 * - Submit checks everything; after that, fields re-check as you type.
 * No red text while someone is still typing for the first time.
 */
export function useZodForm<S extends ObjectSchema>(
  schema: S,
  options: Omit<UseFormProps<z.input<S>, unknown, z.output<S>>, 'resolver' | 'mode'> = {}
): UseZodFormResult<S> {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    ...options,
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const register: typeof form.register = (name, registerOptions) =>
    form.register(name, {
      ...registerOptions,
      onBlur: (event) => {
        registerOptions?.onBlur?.(event);
        if (form.getFieldState(name).isDirty) void form.trigger(name);
      },
      onChange: (event) => {
        registerOptions?.onChange?.(event);
        // Before the first submit, reValidateMode doesn't apply yet: re-check fields that already show an error
        if (!form.formState.isSubmitted && form.getFieldState(name).error) void form.trigger(name);
      },
    });
  const fieldNames = Object.keys(schema.shape);

  function assignServerErrors(errors: string[]): string[] {
    return errors.filter((error) => {
      const fieldName = fieldNames.find((name) => error.startsWith(`${name} `));
      if (!fieldName) return true;
      form.setError(fieldName as Path<z.input<S>>, { type: 'server', message: error.slice(fieldName.length + 1) });
      return false;
    });
  }

  return { ...form, register, assignServerErrors };
}
