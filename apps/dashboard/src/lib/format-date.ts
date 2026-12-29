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

/** "Dec 26, 2026, 4:05 PM" */
export function formatDateTime(iso: string, timeZone?: string): string {
  return format(iso, DATE_TIME, timeZone);
}
