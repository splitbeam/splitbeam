"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FC } from "react";
import { Button } from "@/components/ui/button";
import { NewProjectDialog } from "@/components/NewProjectDialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getAvatarColor, getInitials } from "@/lib/avatar-color";
import { cn } from "@/lib/utils";

type ProjectSwitcherProject = { id: string; name: string };

type ProjectSwitcherProps = {
  projects: ProjectSwitcherProject[];
  currentProjectId: string;
  currentProjectName: string;
};

/**
 * The same section in another project: /projects/2/goals → /projects/5/goals.
 * Only the first part after the project id is kept, because deeper pages
 * (e.g. /experiments/19) belong to the old project and don't exist in the new one.
 */
function sameSectionIn(projectId: string, pathname: string): string {
  const section = pathname.split("/")[3]; // ['', 'projects', ':id', section, ...]
  return section
    ? `/projects/${projectId}/${section}`
    : `/projects/${projectId}`;
}

export const ProjectSwitcher: FC<ProjectSwitcherProps> = ({
  projects,
  currentProjectId,
  currentProjectName,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const navigateTo = (href: string) => {
    setIsOpen(false);
    router.push(href);
  };

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 border-border bg-secondary px-3 py-5 text-left text-foreground hover:bg-secondary/70"
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white",
                getAvatarColor(currentProjectId),
              )}
            >
              {getInitials(currentProjectName)}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {currentProjectName}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[--radix-popover-trigger-width] p-0"
        >
          <Command className="bg-transparent">
            <CommandInput placeholder="Search..." />
            <CommandList>
              <CommandEmpty>No projects match.</CommandEmpty>
              <CommandGroup>
                {projects.map((project) => (
                  <CommandItem
                    key={project.id}
                    value={project.name}
                    onSelect={() =>
                      project.id === currentProjectId
                        ? setIsOpen(false)
                        : navigateTo(sameSectionIn(project.id, pathname))
                    }
                    className="gap-3 data-[selected=true]:bg-foreground/[0.06]"
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white",
                        getAvatarColor(project.id),
                      )}
                    >
                      {getInitials(project.name)}
                    </span>
                    <span className="truncate font-medium">{project.name}</span>
                    {project.id === currentProjectId && (
                      <Check className="ml-auto h-4 w-4 shrink-0" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                {/* Searching "new" finds it too */}
                <CommandItem
                  value="New project"
                  onSelect={() => {
                    setIsOpen(false);
                    setNewProjectOpen(true);
                  }}
                  className="gap-3 text-muted-foreground data-[selected=true]:bg-foreground/[0.06] data-[selected=true]:text-foreground"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-dashed border-popover-border">
                    <Plus className="h-4 w-4" />
                  </span>
                  <span className="font-medium">New project</span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <NewProjectDialog
        open={newProjectOpen}
        onOpenChange={setNewProjectOpen}
      />
    </>
  );
};
