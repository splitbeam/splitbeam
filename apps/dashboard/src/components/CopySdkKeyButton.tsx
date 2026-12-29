'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

/** "Copy SDK key" with a text label; the tick and "Copied" show for 2s */
export function CopySdkKeyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    // min-width: "Copied" is shorter than "Copy SDK key", so the button keeps its size
    <Button type="button" variant="outline" onClick={handleCopy} className="min-w-[140px]">
      {copied ? <Check className="text-success" /> : <Copy />}
      {/* aria-live: screen readers hear "Copied" too */}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy SDK key'}</span>
    </Button>
  );
}
