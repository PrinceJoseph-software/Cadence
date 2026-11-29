import { describe, expect, it } from 'vitest';
import {
  detectWhatsAppDateOrder,
  parseJsonChatExport,
  parseWhatsAppExport,
} from '@/lib/behavior-engine/parsers';

const ts = (raw: string, opts = {}) => parseWhatsAppExport(raw, 'Alex', 'work', opts).map((e) => e.timestamp);

describe('WhatsApp parser (BE-09)', () => {
  it('detects day-first exports from any unambiguous line', () => {
    const raw = '05/11/2026, 14:03 - Sam: hello\n25/11/2026, 14:05 - Alex: hi';
    expect(detectWhatsAppDateOrder(raw)).toBe('DMY');
    expect(ts(raw)[0]).toBe('2026-11-05T14:03:00.000Z');
  });

  it('detects month-first exports', () => {
    const raw = '11/05/26, 9:03 PM - Sam: hello\n11/25/26, 9:05 PM - Alex: hi';
    expect(detectWhatsAppDateOrder(raw)).toBe('MDY');
    expect(ts(raw)[0]).toBe('2026-11-05T21:03:00.000Z');
  });

  it('parses year-first dates', () => {
    expect(ts('2026/11/05, 14:03 - Sam: hello')[0]).toBe('2026-11-05T14:03:00.000Z');
  });

  it('honours an explicit date order', () => {
    expect(ts('05/11/2026, 14:03 - Sam: hello', { dateOrder: 'MDY' })[0]).toBe('2026-05-11T14:03:00.000Z');
  });

  it('parses iOS bracket format with seconds, AM/PM and narrow no-break space', () => {
    expect(ts('[11/14/26, 9:42:10 PM] Sam: evening')[0]).toBe('2026-11-14T21:42:10.000Z');
  });

  it('is independent of the host time zone (stores wall-clock as UTC)', () => {
    expect(ts('[11/14/26, 12:00:00 AM] Sam: midnight')[0]).toBe('2026-11-14T00:00:00.000Z');
  });

  it('handles multi-line messages, colons in text and self matching', () => {
    const events = parseWhatsAppExport(
      '11/14/26, 09:42 - Sam: note: call me\nsecond line\n11/14/26, 09:43 - alex: ok',
      'Alex',
      'work'
    );
    expect(events).toHaveLength(2);
    expect(events[0].text).toBe('note: call me\nsecond line');
    expect(events[1].sender).toBe('self');
  });

  it('skips system lines and never substitutes the current time', () => {
    const events = parseWhatsAppExport(
      '11/14/26, 09:42 - Sam: hi\n11/14/26, 09:43 - Sam: <Media omitted>\n13/13/26, 09:44 - Sam: bad date',
      'Alex',
      'work',
      { dateOrder: 'MDY' }
    );
    expect(events).toHaveLength(2);
    expect(events[1].timestamp).toBe(events[0].timestamp);
  });
});

describe('JSON parser (BE-10)', () => {
  it('keeps order for invalid or missing dates instead of using "now"', () => {
    const events = parseJsonChatExport(
      '[{"from":"Sam","text":"a","date":"2026-01-01T10:00:00Z"},{"from":"Sam","text":"b","date":"yesterday"},{"from":"Alex","text":"c"}]',
      'Alex',
      'work'
    );
    expect(events.map((e) => e.timestamp)).toEqual([
      '2026-01-01T10:00:00.000Z',
      '2026-01-01T10:00:00.000Z',
      '2026-01-01T10:00:00.000Z',
    ]);
    expect(events[2].sender).toBe('self');
  });

  it('reads Telegram unix timestamps and text arrays', () => {
    const events = parseJsonChatExport(
      '{"messages":[{"from":"Sam","date_unixtime":"1767261600","text":["hi ",{"type":"bold","text":"there"}]}]}',
      'Alex',
      'work'
    );
    expect(events[0].text).toBe('hi there');
    expect(events[0].timestamp).toBe('2026-01-01T10:00:00.000Z');
  });
});

describe('group chats (BE-06)', () => {
  const raw = [
    '11/14/26, 09:00 - Sam: morning all',
    '11/14/26, 09:01 - Alex: hi',
    '11/14/26, 09:02 - Kim: hello',
    'continued line from Kim',
    '11/14/26, 09:03 - Sam: shall we start?',
  ].join('\n');

  it('lists participants by activity', async () => {
    const { detectParticipantsFromWhatsApp } = await import('@/lib/behavior-engine/parsers');
    expect(detectParticipantsFromWhatsApp(raw)).toEqual(['Sam', 'Alex', 'Kim']);
  });

  it('keeps only you and the selected participant', () => {
    const events = parseWhatsAppExport(raw, 'Alex', 'work', { otherName: 'Sam' });
    expect(events.map((e) => e.senderName)).toEqual(['Sam', 'Alex', 'Sam']);
    expect(events.some((e) => e.text.includes('continued'))).toBe(false);
  });
});
