import { Lock, Rocket, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type AttentionItem = {
  kind: 'blocked' | 'ready';
  title: string;
  detail: string;
  href: string;
  action: string;
};

// Later: "has a winner" and "traffic split looks off", once results come in one batch
const KIND: Record<AttentionItem['kind'], { icon: LucideIcon; className: string }> = {
  blocked: { icon: Lock, className: 'bg-warning/[0.12] text-warning' },
  ready: { icon: Rocket, className: 'bg-ring/[0.12] text-link' },
};

/** Things waiting on you. The page leaves the section out when there are none. */
export const NeedsAttention: FC<{ items: AttentionItem[] }> = ({ items }) => (
  <section aria-labelledby="needs-attention" className="rounded-lg border border-border bg-card">
    <div className="flex items-baseline justify-between px-[18px] pb-3 pt-4">
      <h2 id="needs-attention" className="text-lg font-semibold">
        Needs your attention
      </h2>
      <span className="text-xs text-muted-foreground">
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </span>
    </div>
    <ul>
      {items.map((item) => {
        const { icon: Icon, className } = KIND[item.kind];
        return (
          <li key={item.href + item.title} className="flex items-center gap-3.5 border-t border-border px-[18px] py-3.5">
            <span aria-hidden="true" className={cn('flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg', className)}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-medium">{item.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{item.detail}</p>
            </div>
            <Button asChild variant="outline" size="sm" className="h-[32px] shrink-0 px-3 text-[13px]">
              <Link href={item.href}>{item.action}</Link>
            </Button>
          </li>
        );
      })}
    </ul>
  </section>
);
