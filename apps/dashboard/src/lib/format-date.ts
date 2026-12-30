// One place for how dates look across the dashboard.
// The locale is fixed ('en-US') so the server and the browser produce the same
// words; only the time zone differs (see components/ui/date-time.tsx).

const DATE: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
const DATE_TIME: Intl.DateTimeFormatOptions = { ...DATE, hour: 'numeric', minute: '2-digit' };

function format(iso: string, options: Intl.DateTimeFormatOptions, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—'; // bad or missing value: show a dash, don't crash the page
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone }).format(date);
}

/** "Dec 26, 2026" */
export function formatDate(iso: string, timeZone?: string): string {
  return format(iso, DATE, timeZone);
}

/**
 * "just now", "5 minutes ago", "2 hours ago", "yesterday", then a plain date
 * after a week (relative times stop being useful past that).
 */
export function formatRelative(iso: string, now: Date = new Date(), timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, 'hour');
  const days = Math.round(hours / 24);
  if (days < 7) return rtf.format(-days, 'day');
  return formatDate(iso, timeZone);
}

/** "Dec 26, 2026, 4:05 PM" */
export function formatDateTime(iso: string, timeZone?: string): string {
  return format(iso, DATE_TIME, timeZone);
}

/** "4:05 PM" */
export function formatTime(iso: string, timeZone?: string): string {
  return format(iso, { hour: 'numeric', minute: '2-digit' }, timeZone);
}

/** "2026-12-30" in the given time zone: groups entries by the viewer's own calendar day */
export function dayKey(iso: string, timeZone?: string): string {
  return format(iso, { year: 'numeric', month: '2-digit', day: '2-digit' }, timeZone).replace(
    /(\d+)\/(\d+)\/(\d+)/,
    '$3-$1-$2',
  );
}

/** "Today", "Yesterday", "Sun, Dec 27", or "Wed, Dec 31, 2025" for another year */
export function formatDayLabel(iso: string, now: Date = new Date(), timeZone?: string): string {
  const key = dayKey(iso, timeZone);
  if (key === dayKey(now.toISOString(), timeZone)) return 'Today';
  if (key === dayKey(new Date(now.getTime() - 86_400_000).toISOString(), timeZone)) return 'Yesterday';
  const sameYear = key.slice(0, 4) === dayKey(now.toISOString(), timeZone).slice(0, 4);
  return format(iso, { weekday: 'short', month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) }, timeZone);
}
