import { PASSWORD_MIN } from '@/lib/validation/limits';
import { cn } from '@/lib/utils';

const SEGMENTS = 4;

// Index = score. Score 0 means "under the minimum length".
const LEVELS = [
  { label: 'Too short', color: 'bg-[#F87171]' },
  { label: 'Weak', color: 'bg-[#F87171]' },
  { label: 'Fair', color: 'bg-[#FB923C]' },
  { label: 'Good', color: 'bg-[#FACC15]' },
  { label: 'Strong', color: 'bg-[#4ADE80]' },
] as const;

/**
 * 0 until the real rule (PASSWORD_MIN characters) is met, then 1–4.
 * Only the length is enforced by the API; the rest is a hint, never a blocker.
 */
export function passwordScore(password: string): number {
  if (password.length < PASSWORD_MIN) return 0;
  let score = 1;
  if (/[0-9\W_]/.test(password)) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (password.length >= 12) score++;
  return score;
}

/** A 4-segment meter under the password field. Screen readers hear the level instead of the bars. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password);
  const level = LEVELS[score];
  // Light the first segment as soon as something is typed, even when too short.
  const lit = password ? Math.max(score, 1) : 0;

  const spoken = !password
    ? `At least ${PASSWORD_MIN} characters`
    : score === 0
      ? `Too short, ${PASSWORD_MIN} or more characters`
      : `Strength: ${level.label}`;

  return (
    <div className="mt-2.5">
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span
            key={i}
            className={cn('h-1 flex-1 rounded-full transition-colors duration-200', i < lit ? level.color : 'bg-border')}
          />
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {spoken}
      </p>
    </div>
  );
}
