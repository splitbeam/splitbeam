import { Pencil } from 'lucide-react';
import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

type LockedEditButtonProps = {
  /** e.g. "Edit variants" — what the button would do */
  label: string;
  /** Tooltip heading: what's locked */
  title: string;
  /** Tooltip body: what to do about it */
  detail: string;
};

/**
 * A card's edit button, disabled, with the reason in a tooltip.
 * Stands in for the real edit button when a setting can't change
 * (see RUN_LOCKED_FIELDS for why some settings are locked mid-run).
 */
export const LockedEditButton: FC<LockedEditButtonProps> = ({ label, title, detail }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      {/* A disabled button sends no mouse events, so the tooltip sits on this span */}
      <span tabIndex={0} aria-label={`${label}: ${title}`} className="inline-flex shrink-0 cursor-not-allowed rounded-md">
        <Button type="button" variant="ghost" size="icon" disabled aria-hidden="true" tabIndex={-1}>
          <Pencil />
        </Button>
      </span>
    </TooltipTrigger>
    <TooltipContent side="left">
      <div className="space-y-1 py-0.5">
        <p className="font-medium">{title}</p>
        <p className="text-[#4B5470]">{detail}</p>
      </div>
    </TooltipContent>
  </Tooltip>
);
