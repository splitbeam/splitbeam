import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';

/**
 * Split layout for login and signup: the brand and a product preview on the
 * left, the form on the right.
 * Sizes on these pages are in px: the app sets html { font-size: 14px }, so
 * rem-based sizes (h-9, text-sm, max-w-sm) come out smaller than standard Tailwind.
 */
export function AuthLayout({
  title,
  subtitle,
  brandTitle,
  brandText,
  showcase,
  topLink,
  children,
}: {
  title: string;
  subtitle: string;
  brandTitle: ReactNode;
  brandText: string;
  showcase: ReactNode;
  /** Optional link shown at the top right of the form side (e.g. "Already have an account? Sign in") */
  topLink?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel: hidden on small screens, where the form needs the room */}
      <section className="hidden w-[580px] max-w-[45%] shrink-0 flex-col border-r border-border bg-sidebar px-14 py-12 lg:flex">
        <Logo size={30} />
        <div className="my-auto flex flex-col gap-9 py-12">
          <div>
            <h1 className="text-[36px] font-semibold leading-[1.15] tracking-tight">{brandTitle}</h1>
            <p className="mt-3.5 max-w-[420px] text-[16px] leading-relaxed text-[#A9B1C6]">{brandText}</p>
          </div>
          {showcase}
        </div>
      </section>

      <main className="flex flex-1 flex-col px-6 py-8 lg:px-8">
        {topLink && <div className="self-end text-[14px] text-muted-foreground">{topLink}</div>}
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">
            {/* On small screens the brand panel is hidden, so show the logo here */}
            <Logo size={28} className="mb-10 lg:hidden" />
            <h2 className="text-[26px] font-semibold tracking-tight">{title}</h2>
            <p className="mt-2 text-[15px] text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
