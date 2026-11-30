import type { ContextType, MessageEvent } from './types';

// Handles both iOS: [11/14/26, 9:42:10 AM] Name: Message
// and Android: 11/14/26, 09:42 - Name: Message
// (optionally preceded by the U+200E mark some exports add, and with U+202F before AM/PM)
const WHATSAPP_LINE_REGEX =
  /^‎?(?:\[?(\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}),?\s+(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?[APap]\.?\s?[Mm]\.?)?)\]?(?:\s*-\s*|\s+))([^:]*?):\s?(.*)$/;

// Any line that starts a new entry (date, time, separator), including system lines with no sender,
// such as "12/09/2026, 00:15 - The message timer was updated." or "Ella pinned a message.".
const WHATSAPP_ENTRY_START =
  /^‎?\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?[APap]\.?\s?[Mm]\.?)?\]?(?:\s*-\s|\s)/;

/**
 * WhatsApp writes your own messages with an empty name when your profile has none
 * ("06:13 - : Good evening"); those are yours.
 */
export const WHATSAPP_UNNAMED_SENDER = 'You';

/** Markers WhatsApp adds inside message text. */
const INLINE_MARKERS = /\s*<(?:This message was edited|Este mensaje fue editado|Ce message a été modifié|Diese Nachricht wurde bearbeitet)>\s*/gi;

/** A whole message that is only a placeholder, e.g. "<Media omitted>", "<Video note omitted>". */
const PLACEHOLDER_ONLY = /^<[^<>]{1,40}omitted>$|^(null|This message was deleted|You deleted this message)$/i;

const SYSTEM_PHRASES = [
  'messages and calls are end-to-end encrypted',
  'created group',
  'added you',
  'changed the subject',
  '<media omitted>',
  'image omitted',
  'video omitted',
  'audio omitted',
  'sticker omitted',
  'this message was deleted',
];

export type DateOrder = 'DMY' | 'MDY' | 'YMD';

export interface WhatsAppParseOptions {
  /** 'auto' (default) inspects the whole file: a first field > 12 ⇒ DMY, a second field > 12 ⇒ MDY,
   *  a 4-digit first field ⇒ YMD. Ambiguous files fall back to DMY when '.' is the separator, else MDY. */
  dateOrder?: DateOrder | 'auto';
  /** For group chats: analyse only this participant. Messages from anyone who is neither you nor
   *  this person are dropped (otherwise every non-self sender is merged into one "other"). */
  otherName?: string;
}

function splitDate(datePart: string): { parts: number[]; sep: string; firstLen: number } {
  const sep = datePart.includes('.') ? '.' : datePart.includes('-') ? '-' : '/';
  const raw = datePart.split(/[/.-]/);
  return { parts: raw.map((p) => parseInt(p, 10)), sep, firstLen: raw[0]?.length ?? 0 };
}

/** Infers the date field order used by a WhatsApp export from all of its message lines. */
export function detectWhatsAppDateOrder(rawText: string): DateOrder {
  let dmyEvidence = 0;
  let mdyEvidence = 0;
  let ymdEvidence = 0;
  let dotSeparated = 0;
  let total = 0;
  for (const line of rawText.split(/\r?\n/)) {
    const match = line.match(WHATSAPP_LINE_REGEX);
    if (!match) continue;
    const { parts, sep, firstLen } = splitDate(match[1]);
    total += 1;
    if (sep === '.') dotSeparated += 1;
    if (firstLen === 4) ymdEvidence += 1;
    else if (parts[0] > 12) dmyEvidence += 1;
    else if (parts[1] > 12) mdyEvidence += 1;
  }
  if (ymdEvidence > 0 && ymdEvidence >= dmyEvidence + mdyEvidence) return 'YMD';
  if (dmyEvidence > mdyEvidence) return 'DMY';
  if (mdyEvidence > dmyEvidence) return 'MDY';
  return total > 0 && dotSeparated / total > 0.5 ? 'DMY' : 'MDY';
}

/**
 * Converts a WhatsApp date + time to an ISO timestamp. The export carries no time zone, so the
 * wall-clock time is stored as UTC: results do not depend on the server's or browser's time zone,
 * and gaps between messages are preserved (except across DST changes). Returns null if invalid.
 */
export function parseWhatsAppDateTime(
  datePart: string,
  timePart: string,
  order: DateOrder
): string | null {
  const { parts } = splitDate(datePart);
  if (parts.length !== 3 || parts.some((p) => !Number.isFinite(p))) return null;
  let year: number;
  let month: number;
  let day: number;
  if (order === 'YMD') [year, month, day] = parts;
  else if (order === 'DMY') [day, month, year] = parts;
  else [month, day, year] = parts;
  if (year < 100) year += 2000;

  const timeMatch = timePart
    .trim()
    .match(/^(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([APap])?\.?\s?[Mm]?\.?$/);
  if (!timeMatch) return null;
  let hours = parseInt(timeMatch[1], 10);
  const minutes = parseInt(timeMatch[2], 10);
  const seconds = timeMatch[3] ? parseInt(timeMatch[3], 10) : 0;
  const ampm = timeMatch[4]?.toUpperCase();
  if (ampm === 'P' && hours < 12) hours += 12;
  if (ampm === 'A' && hours === 12) hours = 0;

  if (month < 1 || month > 12 || day < 1 || day > 31 || hours > 23 || minutes > 59 || seconds > 59) {
    return null;
  }
  const ms = Date.UTC(year, month - 1, day, hours, minutes, seconds);
  const d = new Date(ms);
  // Reject roll-overs such as 31/02.
  if (d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return d.toISOString();
}

/** Participants in order of message count (most active first). */
export function detectParticipantsFromWhatsApp(rawText: string): string[] {
  const names = new Map<string, number>();
  const lines = rawText.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(WHATSAPP_LINE_REGEX);
    if (match) {
      const sender = match[3].trim() || WHATSAPP_UNNAMED_SENDER;
      const body = match[4].trim().toLowerCase();
      if (body && !PLACEHOLDER_ONLY.test(body) && !SYSTEM_PHRASES.some((s) => body.includes(s))) {
        names.set(sender, (names.get(sender) ?? 0) + 1);
      }
    }
  }
  return Array.from(names.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
}

export function parseWhatsAppExport(
  rawText: string,
  selfName: string,
  context: ContextType,
  options: WhatsAppParseOptions = {}
): MessageEvent[] {
  const order: DateOrder =
    !options.dateOrder || options.dateOrder === 'auto'
      ? detectWhatsAppDateOrder(rawText)
      : options.dateOrder;
  const lines = rawText.split(/\r?\n/);
  const events: MessageEvent[] = [];
  const normalizedSelf = selfName.trim().toLowerCase();
  const normalizedOther = options.otherName?.trim().toLowerCase() || null;
  let lastTimestamp: string | null = null;
  let lastWasSystem = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(WHATSAPP_LINE_REGEX);
    if (match) {
      const [, datePart, timePart, rawSender, body] = match;
      const cleanBody = body.replace(INLINE_MARKERS, ' ').trim();
      if (
        !cleanBody ||
        PLACEHOLDER_ONLY.test(cleanBody) ||
        SYSTEM_PHRASES.some((s) => cleanBody.toLowerCase().includes(s))
      ) {
        lastWasSystem = true;
        continue;
      }
      lastWasSystem = false;
      const senderName = rawSender.trim() || WHATSAPP_UNNAMED_SENDER;
      const isSelf = senderName.toLowerCase() === normalizedSelf;
      if (normalizedOther && !isSelf && senderName.toLowerCase() !== normalizedOther) {
        lastWasSystem = true; // also swallow this message's continuation lines
        continue;
      }
      // An unparseable date keeps the message in place (previous timestamp) instead of "now".
      const timestamp: string =
        parseWhatsAppDateTime(datePart, timePart, order) ?? lastTimestamp ?? new Date(0).toISOString();
      lastTimestamp = timestamp;
      events.push({
        id: `wa_${events.length + 1}`,
        sender: isSelf ? 'self' : 'other',
        senderName,
        timestamp,
        text: cleanBody,
        context,
      });
    } else if (WHATSAPP_ENTRY_START.test(line)) {
      // A timestamped line without "Name: " is a system notice; it must not join the previous message.
      lastWasSystem = true;
    } else if (events.length > 0 && !lastWasSystem && line.trim().length > 0) {
      // Multi-line message continuation
      const extra = line.replace(INLINE_MARKERS, ' ').trim();
      if (extra) events[events.length - 1].text += `\n${extra}`;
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
  const items = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.messages) ? parsed.messages : [];
  const normalizedSelf = selfName.trim().toLowerCase();
  const events: MessageEvent[] = [];
  let lastTimestamp: string | null = null;

  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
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

    // Telegram exports use `date` (ISO) and/or `date_unixtime` (seconds).
    const unix = Number(item.date_unixtime);
    const tsRaw = item.date ?? item.timestamp ?? item.created_at;
    let tsDate = Number.isFinite(unix) && unix > 0 ? new Date(unix * 1000) : new Date(String(tsRaw ?? ''));
    if (tsRaw === undefined && !(Number.isFinite(unix) && unix > 0)) tsDate = new Date(NaN);

    if (!rawText.trim()) continue;

    // Missing or invalid dates keep the message in order (previous timestamp) instead of "now".
    const timestamp: string = Number.isNaN(tsDate.getTime())
      ? (lastTimestamp ?? new Date(0).toISOString())
      : tsDate.toISOString();
    lastTimestamp = timestamp;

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
