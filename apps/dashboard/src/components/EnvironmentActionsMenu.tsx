'use client';

import { Check, Copy, MoreVertical, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { RegenerateKeyDialog } from '@/components/RegenerateKeyDialog';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export function EnvironmentActionsMenu({
  projectId,
  environmentId,
  environmentName,
  apiKey,
}: {
  projectId: string;
  environmentId: number;
  environmentName: string;
  apiKey: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [regenerateOpen, setRegenerateOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" size="icon" aria-label="More actions">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-48 border-border bg-popover p-1">
          {apiKey && (
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(apiKey);
                setCopied(true);
                setTimeout(() => {
                  setMenuOpen(false);
                  setCopied(false); // reset for next time
                }, 1000);
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy key'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setRegenerateOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate key
          </button>
        </PopoverContent>
      </Popover>

      {/* Sibling of the Popover, so it survives when the menu closes */}
      <RegenerateKeyDialog
        projectId={projectId}
        environmentId={environmentId}
        environmentName={environmentName}
        open={regenerateOpen}
        onOpenChange={setRegenerateOpen}
      />
    </>
  );
}