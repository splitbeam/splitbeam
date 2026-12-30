'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSignOut } from '@/hooks/useSignOut';

/** For pages without the sidebar, like "Create a project" */
export function SignOutButton() {
  const { signOut, pending, error } = useSignOut();

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" size="sm" loading={pending} onClick={signOut} className="h-[30px] text-[13px]">
        <LogOut />
        Sign out
      </Button>
      {error && <p className="max-w-xs text-right text-xs text-destructive">{error}</p>}
    </div>
  );
}
