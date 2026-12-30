'use client';

import { FlaskConical, History, Home, KeyRound, Settings, Tags, Target, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FC, ReactNode } from 'react';
import { AccountMenu } from '@/components/AccountMenu';
import { Logo } from '@/components/Logo';
import { ProjectSwitcher } from '@/components/ProjectSwitcher';
import { cn } from '@/lib/utils';

type NavItem = { label: string; href: string; icon: LucideIcon; exact?: boolean };

type ProjectSidebarProject = { id: string; name: string };

type ProjectSidebarProps = {
  projectId: string;
  projectName: string;
  projects: ProjectSidebarProject[];
  /** "Get started", shown above Settings until setup is done */
  setupGuide?: ReactNode;
  user: { name: string; email: string };
};

const NavLink: FC<{ item: NavItem; pathname: string }> = ({ item: { label, href, icon: Icon, exact }, pathname }) => {
  const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex items-center gap-2.5 rounded-md px-3 py-2 text-base font-medium transition-colors',
        // Quiet wash: a soft white tint for the current page
        isActive
          ? 'bg-foreground/[0.07] text-foreground'
          : 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground'
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
      {label}
    </Link>
  );
};

export const ProjectSidebar: FC<ProjectSidebarProps> = ({ projectId, projectName, projects, setupGuide, user }) => {
  const pathname = usePathname();
  const basePath = `/projects/${projectId}`;

  const navItems: NavItem[] = [
    { label: 'Overview', href: basePath, icon: Home, exact: true },
    { label: 'Experiments', href: `${basePath}/experiments`, icon: FlaskConical },
    { label: 'Context keys', href: `${basePath}/context-keys`, icon: Tags },
    { label: 'Environments', href: `${basePath}/environments`, icon: KeyRound },
    { label: 'Goals', href: `${basePath}/goals`, icon: Target },
    { label: 'Activity', href: `${basePath}/activity`, icon: History },
  ];

  return (
    <aside className="flex w-[256px] shrink-0 flex-col overflow-y-auto border-r border-border bg-sidebar px-3 pb-3 pt-[18px]">
      <Link href="/projects" aria-label="Splitbeam home" className="mb-[18px] self-start rounded-md px-2 text-foreground">
        <Logo />
      </Link>
      <ProjectSwitcher projects={projects} currentProjectId={projectId} currentProjectName={projectName} />

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}

        {/* Settings sits apart at the bottom, like Linear and Vercel */}
        <div className="mt-auto">
          {setupGuide}
          <div className="border-t border-border pt-3">
            <NavLink item={{ label: 'Settings', href: `${basePath}/settings`, icon: Settings }} pathname={pathname} />
          </div>
          <div className="mt-1.5 border-t border-border pt-2">
            <AccountMenu name={user.name} email={user.email} />
          </div>
        </div>
      </nav>
    </aside>
  );
};
