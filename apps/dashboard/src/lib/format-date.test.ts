import { describe, expect, it } from 'vitest';
import { dayKey, formatDate, formatDateTime, formatDayLabel, formatRelative, formatTime } from './format-date';

describe('formatDate', () => {
  it('formats an ISO timestamp as a short date', () => {
    expect(formatDate('2026-12-26T10:30:00Z', 'UTC')).toBe('Dec 26, 2026');
  });

  it('uses the given time zone, so late-UTC times can land on the next day', () => {
    // 22:30 UTC is 03:30 the next day in Karachi (UTC+5)
    expect(formatDate('2026-12-26T22:30:00Z', 'UTC')).toBe('Dec 26, 2026');
    expect(formatDate('2026-12-26T22:30:00Z', 'Asia/Karachi')).toBe('Dec 27, 2026');
  });

  it('shows a dash for a value that is not a date', () => {
    expect(formatDate('not a date', 'UTC')).toBe('—');
  });
});

describe('formatDateTime', () => {
  it('adds the time', () => {
    // Some Node/ICU versions put a narrow no-break space before "PM"; compare with a normal space
    expect(formatDateTime('2026-12-26T16:05:00Z', 'UTC').replace('\u202f', ' ')).toBe('Dec 26, 2026, 4:05 PM');
  });
});

describe('formatRelative', () => {
  const now = new Date('2026-12-30T12:00:00Z');

  it('says "just now" under a minute', () => {
    expect(formatRelative('2026-12-30T11:59:30Z', now)).toBe('just now');
  });

  it('counts minutes, hours and days', () => {
    expect(formatRelative('2026-12-30T11:55:00Z', now)).toBe('5 minutes ago');
    expect(formatRelative('2026-12-30T10:00:00Z', now)).toBe('2 hours ago');
    expect(formatRelative('2026-12-29T12:00:00Z', now)).toBe('yesterday');
    expect(formatRelative('2026-12-27T12:00:00Z', now)).toBe('3 days ago');
  });

  it('falls back to a date after a week', () => {
    expect(formatRelative('2026-12-01T12:00:00Z', now, 'UTC')).toBe('Dec 1, 2026');
  });
});

describe('day grouping', () => {
  const now = new Date('2026-12-30T12:00:00Z');

  it('formats the time of day', () => {
    expect(formatTime('2026-12-30T16:05:00Z', 'UTC').replace('\u202f', ' ')).toBe('4:05 PM');
  });

  it('keys by the calendar day in the given time zone', () => {
    // 9 PM in New York is already the next day in UTC
    expect(dayKey('2026-12-31T02:00:00Z', 'America/New_York')).toBe('2026-12-30');
    expect(dayKey('2026-12-31T02:00:00Z', 'UTC')).toBe('2026-12-31');
  });

  it('labels days', () => {
    expect(formatDayLabel('2026-12-30T08:00:00Z', now, 'UTC')).toBe('Today');
    expect(formatDayLabel('2026-12-29T23:00:00Z', now, 'UTC')).toBe('Yesterday');
    expect(formatDayLabel('2026-12-27T10:00:00Z', now, 'UTC')).toBe('Sun, Dec 27');
    expect(formatDayLabel('2025-12-31T10:00:00Z', now, 'UTC')).toBe('Wed, Dec 31, 2025');
  });
});
