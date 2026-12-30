'use client';

import { ChevronsUpDown, Loader2, LogOut } from 'lucide-react';
import { useState, type FC } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { menuItemVariants } from '@/components/ui/menu-item';
import { useSignOut } from '@/hooks/useSignOut';
import { getInitials } from '@/lib/avatar-color';
import { cn } from '@/lib/utils';

type AccountMenuProps = { name: string; email: string };

/** The account row at the bottom of the sidebar. Opens to the right: who you are, then Sign out. */
export const AccountMenu: FC<AccountMenuProps> = ({ name, email }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { signOut, pending, error } = useSignOut();
  const displayName = name.trim() || email;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${displayName}`}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors',
            'hover:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
            isOpen && 'bg-foreground/[0.07]'
          )}
        >
          <span
            aria-hidden="true"
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-link"
          >
            {getInitials(displayName)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">{displayName}</span>
            {name.trim() && <span className="block truncate text-xs text-muted-foreground">{email}</span>}
          </span>
          <ChevronsUpDown className="h-[14px] w-[14px] shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>

      {/* Opens to the right, clear of the sidebar: 24px = the sidebar's 12px padding + a 12px gap. alignOffset lifts it 20px */}
      <PopoverContent side="right" align="end" sideOffset={20} alignOffset={20} className="w-[240px] p-1">
        <div className="-mx-1 mb-1 border-b border-popover-border px-3.5 pb-2.5 pt-2">
          <p className="truncate text-sm font-semibold">{displayName}</p>
          {name.trim() && <p className="mt-0.5 truncate text-xs text-muted-foreground">{email}</p>}
        </div>
        <button type="button" onClick={signOut} disabled={pending} className={menuItemVariants()}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
          Sign out
        </button>
        {error && <p className="px-3 pb-2 pt-1 text-xs text-destructive">{error}</p>}
      </PopoverContent>
    </Popover>
  );
};
