'use client';

import {
  createContext,
  useContext,
  useState,
  type FC,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

type TabsContextValue = { value: string; setValue: (value: string) => void };
const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) throw new Error(`<${component}> must be used inside <Tabs>`);
  return context;
}

type TabsProps = { defaultValue: string; children: ReactNode; className?: string };

export const Tabs: FC<TabsProps> = ({ defaultValue, children, className }) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

/**
 * The row of tabs. A soft pill slides to whichever tab the pointer is over
 * and fades out when the pointer leaves the row. Works with any role="tab" child,
 * so it can be used without <Tabs> (e.g. as a filter row).
 */
export const TabsList: FC<HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => {
  // Position is kept after the pointer leaves, so the next hover slides from the last tab, not from the left edge
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });

  function handleMouseOver(event: MouseEvent<HTMLDivElement>) {
    const tab = (event.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    if (!tab || !event.currentTarget.contains(tab)) return;
    setPill({ left: tab.offsetLeft, width: tab.offsetWidth, visible: true });
  }

  return (
    <div
      role="tablist"
      onMouseOver={handleMouseOver}
      onMouseLeave={() => setPill((current) => ({ ...current, visible: false }))}
      className={cn('relative flex gap-1 border-b border-border', className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-1.5 top-1 rounded-md bg-ring/[0.12]',
          'transition-[left,width,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-opacity',
          pill.visible ? 'opacity-100' : 'opacity-0'
        )}
        style={{ left: pill.left, width: pill.width }}
      />
      {children}
    </div>
  );
};

type TabButtonProps = { selected: boolean; onClick: () => void; children: ReactNode; className?: string };

/** One tab. Use inside <TabsList>; TabsTrigger wraps it for <Tabs>. */
export const TabButton: FC<TabButtonProps> = ({ selected, onClick, children, className }) => (
  <button
    type="button"
    role="tab"
    aria-selected={selected}
    onClick={onClick}
    className={cn(
      // relative: sits above the hover pill
      'relative -mb-px flex items-center gap-2 rounded-t-md border-b-2 px-3 pb-3 pt-2.5 text-sm font-medium transition-colors',
      'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
      selected ? 'border-ring text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
      className
    )}
  >
    {children}
  </button>
);

type TabsTriggerProps = { value: string; children: ReactNode; className?: string };

export const TabsTrigger: FC<TabsTriggerProps> = ({ value, children, className }) => {
  const { value: activeValue, setValue } = useTabsContext('TabsTrigger');
  return (
    <TabButton selected={activeValue === value} onClick={() => setValue(value)} className={className}>
      {children}
    </TabButton>
  );
};

type TabsContentProps = { value: string; children: ReactNode; className?: string };

export const TabsContent: FC<TabsContentProps> = ({ value, children, className }) => {
  const { value: activeValue } = useTabsContext('TabsContent');
  if (activeValue !== value) return null;
  return (
    <div role="tabpanel" className={cn('flex flex-col gap-5 pt-6', className)}>
      {children}
    </div>
  );
};
