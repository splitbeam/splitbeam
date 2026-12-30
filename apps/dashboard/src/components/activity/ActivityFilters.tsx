'use client';

import { Check, ChevronDown, Users } from 'lucide-react';
import Link from 'next/link';
import { useState, type FC, type MouseEvent, type ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { menuItemVariants } from '@/components/ui/menu-item';
import { getInitials } from '@/lib/avatar-color';
import { ACTIVITY_FILTERS, type ActivityFilter, type ActivityPerson } from '@/lib/activity';
import { cn } from '@/lib/utils';

type Props = {
  base: string;
  type: ActivityFilter | null;
  user: string | null;
  people: ActivityPerson[];
  myEmail: string;
};

/** Builds the Activity URL, keeping whichever filter isn't changing */
function activityHref(base: string, type: ActivityFilter | null, user: string | null): string {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (user) params.set('user', user);
  const query = params.toString();
  return `${base}/activity${query ? `?${query}` : ''}`;
}

/**
 * Filters live in the URL (?type=goals&user=sam@…), so a filtered view can be
 * shared or refreshed, and the server fetches the right page straight away.
 */
export const ActivityFilters: FC<Props> = ({ base, type, user, people, myEmail }) => {
  const [open, setOpen] = useState(false);
  // Same sliding hover as the tabs (components/ui/tabs.tsx), rounded to match the pills.
  // Position stays after the pointer leaves, so the next hover slides from the last pill.
  const [hover, setHover] = useState({ left: 0, top: 0, width: 0, visible: false });

  function handleMouseOver(event: MouseEvent<HTMLDivElement>) {
    const pill = (event.target as HTMLElement).closest<HTMLElement>('[data-filter-pill]');
    if (!pill || !event.currentTarget.contains(pill)) return;
    setHover({ left: pill.offsetLeft, top: pill.offsetTop, width: pill.offsetWidth, visible: true });
  }

  // You first, then everyone else (the API already sorts them by name)
  const me = people.find((person) => person.email === myEmail);
  const others = people.filter((person) => person.email !== myEmail);
  const named = (person: ActivityPerson) => person.name ?? person.email.split('@')[0];
  const options: PersonOption[] = [
    ...(me ? [{ email: me.email, label: 'You', sub: me.email, initials: getInitials(named(me)) }] : []),
    ...others.map((person) => ({
      email: person.email,
      label: person.name ?? person.email,
      sub: person.name ? person.email : null,
      initials: getInitials(named(person)),
    })),
  ];
  // A ?user= from an old link may not be in the list: still show it, so the pill never hides an active filter
  const selected =
    options.find((option) => option.email === user) ??
    (user ? { email: user, label: user, sub: null, initials: getInitials(user.split('@')[0]) } : null);

  // Search only helps once the list is long
  const [search, setSearch] = useState('');
  const showSearch = options.length > 6;
  const term = search.trim().toLowerCase();
  const visible = term
    ? options.filter((option) => `${option.label} ${option.sub ?? ''}`.toLowerCase().includes(term))
    : options;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <div
        role="group"
        aria-label="Filter by type"
        onMouseOver={handleMouseOver}
        onMouseLeave={() => setHover((current) => ({ ...current, visible: false }))}
        className="relative flex flex-wrap gap-2"
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute h-[30px] rounded-full bg-ring/[0.12]',
            'transition-[left,top,width,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-opacity',
            hover.visible ? 'opacity-100' : 'opacity-0',
          )}
          style={{ left: hover.left, top: hover.top, width: hover.width }}
        />
        {ACTIVITY_FILTERS.map((filter) => {
          const active = filter.value === type;
          return (
            <Link
              key={filter.label}
              href={activityHref(base, filter.value, user)}
              data-filter-pill
              aria-current={active ? 'true' : undefined}
              className={cn(
                // relative: sits above the sliding hover (the wash shows through the outlined pills)
                'relative inline-flex h-[30px] items-center rounded-full border px-3 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active
                  ? 'border-popover-border bg-accent text-foreground'
                  : 'border-border text-foreground/80 hover:text-foreground',
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setSearch('');
        }}
      >
        <PopoverTrigger
          aria-label={selected ? `Changed by ${selected.label}` : 'Filter by who made the change'}
          // Fixed width, so the pill never jumps when the person changes; long names truncate
          className={cn(
            'inline-flex h-[34px] w-[160px] items-center gap-2 rounded-full border border-border pr-2.5 text-[13px] transition-colors hover:bg-foreground/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-foreground/[0.05]',
            selected ? 'pl-1.5' : 'pl-2.5',
          )}
        >
          {selected ? (
            <Avatar initials={selected.initials} size="sm" />
          ) : (
            <Users className="h-[14px] w-[14px] shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span className={cn('min-w-0 flex-1 truncate text-left', selected ? 'text-foreground' : 'text-muted-foreground')}>
            {selected?.label ?? 'Changed by'}
          </span>
          <ChevronDown className="h-[14px] w-[14px] shrink-0 text-muted-foreground" aria-hidden="true" />
        </PopoverTrigger>

        <PopoverContent align="end" className="w-[260px] p-1">
          {showSearch && (
            <div className="p-1.5 pb-1">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search people…"
                aria-label="Search people"
                className="h-[30px] w-full rounded-md border border-popover-border bg-card px-2.5 text-[13px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          )}

          {!term && (
            <>
              <PersonRow
                href={activityHref(base, type, null)}
                selected={user === null}
                onPick={() => setOpen(false)}
                lead={
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dashed border-popover-border text-muted-foreground">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                }
                label="Everyone"
              />
              {options.length > 0 && <div role="separator" className="-mx-1 my-1 h-px bg-popover-border" />}
            </>
          )}

          {visible.map((option) => (
            <PersonRow
              key={option.email}
              href={activityHref(base, type, option.email)}
              selected={option.email === user}
              onPick={() => setOpen(false)}
              lead={<Avatar initials={option.initials} />}
              label={option.label}
              sub={option.sub}
            />
          ))}
          {term && visible.length === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">No one matches “{search.trim()}”.</p>}
        </PopoverContent>
      </Popover>
    </div>
  );
};

type PersonOption = { email: string; label: string; sub: string | null; initials: string };

const Avatar: FC<{ initials: string; size?: 'sm' | 'md' }> = ({ initials, size = 'md' }) => (
  <span
    aria-hidden="true"
    className={cn(
      'flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-link',
      size === 'sm' ? 'h-[22px] w-[22px] text-[10px]' : 'h-6 w-6 text-[10px]',
    )}
  >
    {initials}
  </span>
);

type PersonRowProps = {
  href: string;
  selected: boolean;
  onPick: () => void;
  lead: ReactNode;
  label: string;
  sub?: string | null;
};

const PersonRow: FC<PersonRowProps> = ({ href, selected, onPick, lead, label, sub }) => (
  <Link
    href={href}
    onClick={onPick}
    aria-current={selected ? 'true' : undefined}
    className={cn(menuItemVariants(), 'gap-2.5 px-2.5', selected && 'bg-foreground/[0.06]')}
  >
    {lead}
    <span className="min-w-0 flex-1">
      <span className="block truncate">{label}</span>
      {sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}
    </span>
    {selected && <Check className="h-4 w-4 shrink-0 text-link" aria-hidden="true" />}
  </Link>
);
