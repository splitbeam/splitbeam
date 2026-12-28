import Link from 'next/link';
import type { FC } from 'react';
import { AccountMenu } from '@/components/AccountMenu';
import { Logo } from '@/components/Logo';

type TopBarProps = { accountEmail: string };

export const TopBar: FC<TopBarProps> = ({ accountEmail }) => (
  <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-sidebar px-4">
    <Link href="/projects" aria-label="Splitbeam home">
      <Logo />
    </Link>

    <div className="flex-1" />

    <AccountMenu email={accountEmail} />
  </header>
);
