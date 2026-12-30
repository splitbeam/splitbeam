'use client';

import { useEffect, useState } from 'react';
import { formatDate, formatDateTime, formatRelative } from '@/lib/format-date';

/**
 * "2 hours ago", with the full date and time on hover.
 * "Now" differs between the server and the browser, so the first render shows
 * the plain UTC date (same on both: no hydration mismatch) and switches to the
 * relative text right after it mounts, in the viewer's time zone.
 */
export function RelativeTime({ value, className }: { value: string; className?: string }) {
  const [view, setView] = useState({ text: formatDate(value, 'UTC'), title: formatDateTime(value, 'UTC') });

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setView({ text: formatRelative(value, new Date(), timeZone), title: formatDateTime(value, timeZone) });
  }, [value]);

  return (
    <time dateTime={value} title={view.title} className={className}>
      {view.text}
    </time>
  );
}
