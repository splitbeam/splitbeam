import type { SVGProps } from 'react';

/** The Splitbeam mark: one beam splitting into two variants */
export function LogoMark({ size = 24, ...props }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <path d="M6 20 H17 L34 10" stroke="#818CF8" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 20 H17 L34 30" stroke="#2DD4BF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* The stem follows the text colour, so it works on dark and light backgrounds */}
      <path d="M6 20 H17" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}

/** Mark + name, for the sidebar and the sign-in pages */
export function Logo({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className ?? ''}`}>
      <LogoMark size={size} />
      <span className="font-semibold tracking-tight" style={{ fontSize: size * 0.7 }}>
        splitbeam
      </span>
    </span>
  );
}
