import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime } from './format-date';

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
