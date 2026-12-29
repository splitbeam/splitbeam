'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type CopyKeyButtonProps = {
  value: string;
  /**
   * Hidden until its parent is hovered or it gets keyboard focus.
   * The parent needs the `group` class.
   */
  hoverOnly?: boolean;
  /** Says what gets copied, for screen readers and the native tooltip */
  label?: string;
};

export function CopyKeyButton({ value, hoverOnly = false, label = 'Copy key' }: CopyKeyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // back to the copy icon after 2s
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        'h-7 w-7 text-muted-foreground',
        hoverOnly && [
          'h-[22px] w-[22px] rounded-[5px] hover:bg-foreground/[0.08] hover:text-foreground [&_svg]:size-[14px]',
          // Stays visible while showing the tick, even if the pointer has left
          copied ? 'opacity-100' : 'opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100',
        ]
      )}
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
    >
      {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
      {/* Says "Copied" to screen readers; the icon change alone isn't announced */}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </Button>
  );
}
