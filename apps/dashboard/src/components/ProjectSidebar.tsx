'use client';

import { FlaskConical, Home, KeyRound, Tags, Target, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FC } from 'react';
import { ProjectSwitcher } from '@/components/ProjectSwitcher';
import { cn } from '@/lib/utils';

type NavItem = { label: string; href: string; icon: LucideIcon; exact?: boolean };

type ProjectSidebarProject = { id: string; name: string };

type ProjectSidebarProps = {
  projectId: string;
  projectName: string;
  projects: ProjectSidebarProject[];
};

export const ProjectSidebar: FC<ProjectSidebarProps> = ({ projectId, projectName, projects }) => {
  const pathname = usePathname();
  const basePath = `/projects/${projectId}`;

  const navItems: NavItem[] = [
    { label: 'Overview', href: basePath, icon: Home, exact: true },
    { label: 'Experiments', href: `${basePath}/experiments`, icon: FlaskConical },
    { label: 'Context keys', href: `${basePath}/context-keys`, icon: Tags },
    { label: 'Environments', href: `${basePath}/environments`, icon: KeyRound },
    { label: 'Goals', href: `${basePath}/goals`, icon: Target },
  ];

  return (
    <aside className="flex w-[256px] shrink-0 flex-col overflow-y-auto border-r border-border bg-sidebar px-3 py-4">
      <ProjectSwitcher projects={projects} currentProjectId={projectId} currentProjectName={projectName} />

      <nav className="mt-6 flex flex-col gap-1">
        {navItems.map(({ label, href, icon: Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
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
        })}
      </nav>
    </aside>
  );
};
