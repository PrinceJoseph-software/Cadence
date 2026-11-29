import type { ContextType, MessageEvent } from './types';

// Handles both iOS: [11/14/26, 9:42:10 AM] Name: Message
// and Android: 11/14/26, 09:42 - Name: Message
const WHATSAPP_LINE_REGEX =
  /^(?:\[?(\d{1,4}[\/.-]\d{1,2}[\/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?)\]?(?:\s*-\s*|\s+))([^:]+?):\s(.*)$/;

const SYSTEM_PHRASES = [
  'messages and calls are end-to-end encrypted',
  'created group',
  'added you',
  'changed the subject',
  '<media omitted>',
  'image omitted',
];

function parseDateTime(datePart: string, timePart: string): string {
  const cleanDate = datePart.replace(/\./g, '/').replace(/-/g, '/');
  const parts = cleanDate.split('/').map((p) => parseInt(p, 10));
  let year = parts[2] ?? 2026;
  if (year < 100) year += 2000;
  let month = parts[0] ?? 1;
  let day = parts[1] ?? 1;

  // Handle DD/MM/YYYY when first component > 12
  if (parts[0] > 12) {
    day = parts[0];
    month = parts[1];
  } else if (parts[0] > 31) {
    year = parts[0];
    month = parts[1];
    day = parts[2] ?? 1;
  }

  const timeMatch = timePart.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([APap][Mm])?$/);
  let hours = timeMatch ? parseInt(timeMatch[1], 10) : 12;
  const minutes = timeMatch ? parseInt(timeMatch[2], 10) : 0;
  const seconds = timeMatch && timeMatch[3] ? parseInt(timeMatch[3], 10) : 0;
  const ampm = timeMatch?.[4]?.toUpperCase();

  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;

  const d = new Date(year, Math.max(0, month - 1), Math.max(1, day), hours, minutes, seconds);
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString();
  }
  return d.toISOString();
}

export function detectParticipantsFromWhatsApp(rawText: string): string[] {
  const names = new Set<string>();
  const lines = rawText.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(WHATSAPP_LINE_REGEX);
    if (match) {
      const sender = match[3].trim();
      const body = match[4].trim().toLowerCase();
      if (!SYSTEM_PHRASES.some((s) => body.includes(s))) {
        names.add(sender);
      }
    }
  }
  return Array.from(names);
}

export function parseWhatsAppExport(
  rawText: string,
  selfName: string,
  context: ContextType
): MessageEvent[] {
  const lines = rawText.split(/\r?\n/);
  const events: MessageEvent[] = [];
  const normalizedSelf = selfName.trim().toLowerCase();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(WHATSAPP_LINE_REGEX);
    if (match) {
      const [, datePart, timePart, rawSender, body] = match;
      const cleanBody = body.trim();
      if (SYSTEM_PHRASES.some((s) => cleanBody.toLowerCase().includes(s))) {
        continue;
      }
      const senderName = rawSender.trim();
      const isSelf = senderName.toLowerCase() === normalizedSelf;
      events.push({
        id: `wa_${events.length + 1}`,
        sender: isSelf ? 'self' : 'other',
        senderName,
        timestamp: parseDateTime(datePart, timePart),
        text: cleanBody,
        context,
      });
    } else if (events.length > 0 && line.trim().length > 0) {
      // Multi-line message continuation
      events[events.length - 1].text += `\n${line.trim()}`;
    }
  }

  return events;
}

export function parseJsonChatExport(
  rawJson: string,
  selfName: string,
  context: ContextType
): MessageEvent[] {
  const parsed = JSON.parse(rawJson) as
    | Array<Record<string, unknown>>
    | { messages?: Array<Record<string, unknown>> };
  const items = Array.isArray(parsed) ? parsed : parsed.messages ?? [];
  const normalizedSelf = selfName.trim().toLowerCase();
  const events: MessageEvent[] = [];

  for (const item of items) {
    const rawText =
      typeof item.text === 'string'
        ? item.text
        : Array.isArray(item.text)
          ? item.text
              .map((part) => (typeof part === 'string' ? part : (part as { text?: string })?.text ?? ''))
              .join('')
          : typeof item.content === 'string'
            ? item.content
            : '';

    const senderName = String(
      item.from ??
        item.sender ??
        item.senderName ??
        (item.author as { name?: string } | undefined)?.name ??
        'Participant'
    ).trim();

    const tsRaw = String(item.date ?? item.timestamp ?? item.created_at ?? new Date().toISOString());
    const tsDate = new Date(tsRaw);
    const timestamp = Number.isNaN(tsDate.getTime()) ? new Date().toISOString() : tsDate.toISOString();

    if (!rawText.trim()) continue;

    events.push({
      id: `json_${events.length + 1}`,
      sender: senderName.toLowerCase() === normalizedSelf ? 'self' : 'other',
      senderName,
      timestamp,
      text: rawText.trim(),
      context,
    });
  }

  return events;
}
