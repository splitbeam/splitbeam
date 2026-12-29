'use client';

import { useEffect, useState } from 'react';
import { formatDate, formatDateTime } from '@/lib/format-date';

type DateTimeProps = {
  /** ISO timestamp from the API */
  value: string;
  /** Also show the time ("Dec 26, 2026, 4:05 PM") */
  withTime?: boolean;
  className?: string;
};

/**
 * A date in the viewer's own time zone.
 * The server doesn't know that zone, so the first render uses UTC (same on
 * server and browser, so no hydration mismatch); right after it mounts,
 * it switches to the browser's zone.
 */
export function DateTime({ value, withTime = false, className }: DateTimeProps) {
  const [timeZone, setTimeZone] = useState<string>('UTC');

  useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  const text = withTime ? formatDateTime(value, timeZone) : formatDate(value, timeZone);
  return (
    <time dateTime={value} className={className}>
      {text}
    </time>
  );
}
