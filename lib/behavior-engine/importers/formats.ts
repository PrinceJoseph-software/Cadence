/**
 * Importers for chat exports from common apps. Each importer turns an export into a RawConversation
 * (sender names, timestamps, text); roles (you / them) are assigned later in importers/index.ts.
 *
 * Supported: WhatsApp (.txt), Telegram Desktop (JSON), Discord (DiscordChatExporter JSON/CSV),
 * Slack export (JSON), Facebook Messenger & Instagram (JSON), Google Chat (Takeout JSON),
 * Android SMS Backup & Restore (XML), LINE (.txt), iMessage (imessage-exporter .txt),
 * Signal & other timestamped text logs, generic CSV/TSV, plain "Name: message" text, and the open
 * Cadence Conversation Format (.cadence.json).
 */
import { WHATSAPP_UNNAMED_SENDER, detectParticipantsFromWhatsApp, parseWhatsAppExport } from '../parsers';
import type { Importer, RawConversation, RawMessage } from './types';

// ------------------------------------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------------------------------------

function tryJson(text: string): unknown {
  const t = text.trim();
  if (!(t.startsWith('{') || t.startsWith('['))) return undefined;
  try {
    return JSON.parse(t);
  } catch {
    return undefined;
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Accepts ISO strings, epoch seconds or epoch milliseconds; returns ISO or null. */
export function toIso(value: unknown, wallClockAsUtc = false): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' || (typeof value === 'string' && /^\d{9,13}(\.\d+)?$/.test(value.trim()))) {
    const n = Number(value);
    const ms = n > 1e11 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isFinite(d.getTime()) ? d.toISOString() : null;
  }
  if (typeof value !== 'string') return null;
  let s = value.trim();
  // A time without a zone is wall-clock time of the exporting device; keep it as UTC so results
  // do not depend on where Cadence runs.
  if (wallClockAsUtc && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) s += 'Z';
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d.toISOString() : null;
}

/** Meta (Facebook/Instagram) exports store UTF-8 bytes as \u00XX characters ("Ã©" for "é"). */
export function fixMojibake(s: string): string {
  if (!/[\u0080-ÿ]/.test(s) || /[^\u0000-ÿ]/.test(s)) return s;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, (c) => c.charCodeAt(0)));
  } catch {
    return s;
  }
}

function rankParticipants(messages: RawMessage[]): string[] {
  const counts = new Map<string, number>();
  for (const m of messages) counts.set(m.sender, (counts.get(m.sender) ?? 0) + 1);
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([n]) => n);
}

function finish(formatId: string, messages: RawMessage[], extra: Partial<RawConversation> = {}): RawConversation {
  const clean = messages
    .map((m) => ({ ...m, sender: m.sender.trim() || 'Unknown', text: m.text.trim() }))
    .filter((m) => m.text.length > 0);
  return { formatId, participants: rankParticipants(clean), messages: clean, warnings: [], ...extra };
}

/** RFC 4180 CSV/TSV parser (quoted fields, embedded separators/newlines, doubled quotes). */
export function parseDelimited(text: string, sep = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === sep) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

const decodeXml = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const nonEmptyLines = (text: string) => text.split(/\r?\n/).filter((l) => l.trim().length > 0);

// ------------------------------------------------------------------------------------------------
// importers
// ------------------------------------------------------------------------------------------------

// WhatsApp always writes a comma after the date (iOS "[05/01/2024, 21:15:02]", Android "05/01/2024, 21:15 -").
const WHATSAPP_LINE = /^\u200e?\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4},\s+\d{1,2}[:.]\d{2}/;

export const whatsapp: Importer = {
  id: 'whatsapp',
  label: 'WhatsApp (.txt export)',
  extensions: ['.txt'],
  detect(text) {
    const lines = nonEmptyLines(text).slice(0, 2000);
    if (!lines.length) return 0;
    // Compare against lines that start an entry (date, comma, time), not all lines: one long
    // multi-line message would otherwise hide a genuine export.
    const entries = lines.filter((l) => WHATSAPP_LINE.test(l));
    const hits = entries.filter((l) => /(\s-\s|\]\s)[^:]{0,80}:(\s|$)/.test(l)).length;
    return hits >= 1 && hits / entries.length >= 0.5 && entries.length / lines.length >= 0.02 ? 0.9 : 0;
  },
  parse(text, options) {
    const events = parseWhatsAppExport(text, '\u0000', 'casual', { dateOrder: options?.dateOrder ?? 'auto' });
    const participants = detectParticipantsFromWhatsApp(text);
    return finish(
      'whatsapp',
      events.map((e) => ({ sender: e.senderName, timestamp: e.timestamp, text: e.text })),
      {
        participants,
        // Unnamed messages are the exporter's own.
        ...(participants.includes(WHATSAPP_UNNAMED_SENDER) ? { selfHint: WHATSAPP_UNNAMED_SENDER } : {}),
      }
    );
  },
};

export const telegram: Importer = {
  id: 'telegram',
  label: 'Telegram Desktop (JSON)',
  extensions: ['.json'],
  detect(text) {
    const j = tryJson(text);
    if (!isObj(j) || !Array.isArray(j.messages)) return 0;
    const first = j.messages.find(isObj);
    return first && 'date' in first && ('from' in first || 'type' in first) && !('sender_name' in first) ? 0.95 : 0;
  },
  parse(text) {
    const j = tryJson(text) as { name?: string; messages: Array<Record<string, unknown>> };
    const messages: RawMessage[] = [];
    for (const m of j.messages) {
      if (!isObj(m) || (m.type && m.type !== 'message')) continue;
      const raw = m.text;
      const t =
        typeof raw === 'string'
          ? raw
          : Array.isArray(raw)
            ? raw.map((p) => (typeof p === 'string' ? p : isObj(p) ? String(p.text ?? '') : '')).join('')
            : '';
      messages.push({
        sender: String(m.from ?? m.actor ?? 'Unknown'),
        timestamp: toIso(m.date_unixtime) ?? toIso(m.date, true),
        text: t,
      });
    }
    return finish('telegram', messages, { title: j.name });
  },
};

export const discordJson: Importer = {
  id: 'discord-json',
  label: 'Discord (DiscordChatExporter JSON)',
  extensions: ['.json'],
  detect(text) {
    const j = tryJson(text);
    if (!isObj(j) || !Array.isArray(j.messages)) return 0;
    const first = j.messages.find(isObj);
    return first && isObj(first.author) && 'content' in first ? 0.95 : 0;
  },
  parse(text) {
    const j = tryJson(text) as { channel?: { name?: string }; messages: Array<Record<string, unknown>> };
    const messages = j.messages.filter(isObj).map((m) => {
      const a = (m.author ?? {}) as Record<string, unknown>;
      return {
        sender: String(a.nickname || a.name || 'Unknown'),
        timestamp: toIso(m.timestamp),
        text: String(m.content ?? ''),
      };
    });
    return finish('discord-json', messages, { title: j.channel?.name });
  },
};

export const discordCsv: Importer = {
  id: 'discord-csv',
  label: 'Discord (DiscordChatExporter CSV)',
  extensions: ['.csv'],
  detect(text) {
    const head = text.split(/\r?\n/, 1)[0] ?? '';
    return /^"?AuthorID"?,"?Author"?,"?Date"?,"?Content"?/.test(head) ? 0.97 : 0;
  },
  parse(text) {
    const [header, ...rows] = parseDelimited(text);
    const col = (n: string) => header.findIndex((h) => h.trim() === n);
    const [ia, id, ic] = [col('Author'), col('Date'), col('Content')];
    return finish(
      'discord-csv',
      rows.map((r) => ({ sender: r[ia] ?? 'Unknown', timestamp: toIso(r[id]), text: r[ic] ?? '' }))
    );
  },
};

export const slack: Importer = {
  id: 'slack',
  label: 'Slack export (channel JSON)',
  extensions: ['.json'],
  detect(text) {
    const j = tryJson(text);
    if (!Array.isArray(j)) return 0;
    const first = j.find(isObj);
    return first && 'ts' in first && 'text' in first && ('user' in first || 'user_profile' in first) ? 0.95 : 0;
  },
  parse(text) {
    const j = tryJson(text) as Array<Record<string, unknown>>;
    const messages: RawMessage[] = [];
    for (const m of j) {
      if (!isObj(m) || (typeof m.subtype === 'string' && m.subtype !== 'thread_broadcast')) continue;
      const p = (m.user_profile ?? {}) as Record<string, unknown>;
      messages.push({
        sender: String(p.real_name || p.display_name || m.user_name || m.user || 'Unknown'),
        timestamp: toIso(String(m.ts ?? '').split('.')[0]),
        text: String(m.text ?? '').replace(/<@[A-Z0-9]+>/g, '@someone'),
      });
    }
    messages.sort((a, b) => (a.timestamp ?? '').localeCompare(b.timestamp ?? ''));
    return finish('slack', messages);
  },
};

export const meta: Importer = {
  id: 'meta',
  label: 'Facebook Messenger / Instagram (JSON)',
  extensions: ['.json'],
  detect(text) {
    const j = tryJson(text);
    if (!isObj(j) || !Array.isArray(j.messages)) return 0;
    const first = j.messages.find(isObj);
    return first && 'sender_name' in first && 'timestamp_ms' in first ? 0.97 : 0;
  },
  parse(text) {
    const j = tryJson(text) as { title?: string; messages: Array<Record<string, unknown>> };
    const messages = j.messages
      .filter(isObj)
      .map((m) => ({
        sender: fixMojibake(String(m.sender_name ?? 'Unknown')),
        timestamp: toIso(m.timestamp_ms as number),
        text: fixMojibake(String(m.content ?? '')),
      }))
      .reverse(); // Meta exports newest first
    return finish('meta', messages, { title: j.title ? fixMojibake(j.title) : undefined });
  },
};

export const googleChat: Importer = {
  id: 'google-chat',
  label: 'Google Chat / Hangouts (Takeout JSON)',
  extensions: ['.json'],
  detect(text) {
    const j = tryJson(text);
    if (!isObj(j) || !Array.isArray(j.messages)) return 0;
    const first = j.messages.find(isObj);
    return first && isObj(first.creator) && 'created_date' in first ? 0.95 : 0;
  },
  parse(text) {
    const j = tryJson(text) as { messages: Array<Record<string, unknown>> };
    const messages = j.messages.filter(isObj).map((m) => {
      const c = (m.creator ?? {}) as Record<string, unknown>;
      // e.g. "Friday, January 5, 2024 at 9:15:02 PM UTC"
      const d = String(m.created_date ?? '').replace(/^[A-Za-z]+,\s*/, '').replace(' at ', ' ');
      return { sender: String(c.name || c.email || 'Unknown'), timestamp: toIso(d), text: String(m.text ?? '') };
    });
    return finish('google-chat', messages);
  },
};

export const androidSms: Importer = {
  id: 'android-sms',
  label: 'Android SMS (SMS Backup & Restore XML)',
  extensions: ['.xml'],
  detect(text) {
    return /<smses[\s>]/.test(text.slice(0, 2000)) || /<sms\s[^>]*\bbody=/.test(text.slice(0, 5000)) ? 0.97 : 0;
  },
  parse(text) {
    const messages: RawMessage[] = [];
    const attr = (tag: string, name: string) => {
      const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
      return m ? decodeXml(m[1]) : '';
    };
    for (const tag of text.match(/<sms\s[^>]*?\/?>/g) ?? []) {
      const type = attr(tag, 'type');
      const contact = attr(tag, 'contact_name');
      const them = contact && contact !== '(Unknown)' ? contact : attr(tag, 'address');
      messages.push({ sender: type === '2' ? 'Me' : them, timestamp: toIso(attr(tag, 'date')), text: attr(tag, 'body') });
    }
    messages.sort((a, b) => (a.timestamp ?? '').localeCompare(b.timestamp ?? ''));
    return finish('android-sms', messages, { selfHint: 'Me' });
  },
};

const LINE_DATE = /^(\d{4})[/.](\d{1,2})[/.](\d{1,2})(?:\s*\([^)]*\))?\s*$|^[A-Za-z]{3},\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/;
const LINE_MSG = /^(?:(AM|PM|午前|午後)\s*)?(\d{1,2}):(\d{2})(?:\s*(AM|PM))?\t([^\t]+)\t(.*)$/;

export const line: Importer = {
  id: 'line',
  label: 'LINE (.txt export)',
  extensions: ['.txt'],
  detect(text) {
    const lines = nonEmptyLines(text).slice(0, 200);
    if (/^﻿?\[LINE\]/.test(text)) return 0.98;
    const hits = lines.filter((l) => LINE_MSG.test(l)).length;
    return lines.length && hits / lines.length > 0.4 ? 0.85 : 0;
  },
  parse(text) {
    const messages: RawMessage[] = [];
    let day: [number, number, number] | null = null;
    for (const raw of text.split(/\r?\n/)) {
      const l = raw.replace(/^﻿/, '');
      const d = l.match(LINE_DATE);
      if (d) {
        day = d[1] ? [+d[1], +d[2], +d[3]] : [+d[6], +d[4], +d[5]];
        continue;
      }
      const m = l.match(LINE_MSG);
      if (m) {
        let h = +m[2];
        const ampm = m[1] ?? m[4];
        if ((ampm === 'PM' || ampm === '午後') && h < 12) h += 12;
        if ((ampm === 'AM' || ampm === '午前') && h === 12) h = 0;
        const ts = day ? new Date(Date.UTC(day[0], day[1] - 1, day[2], h, +m[3])).toISOString() : null;
        messages.push({ sender: m[5], timestamp: ts, text: m[6].replace(/^"|"$/g, '') });
      } else if (messages.length && l.trim() && !l.startsWith('[LINE]') && !/^Saved on/i.test(l)) {
        messages[messages.length - 1].text += `\n${l.trim()}`;
      }
    }
    return finish('line', messages);
  },
};

const IMESSAGE_DATE = /^([A-Z][a-z]{2} \d{1,2}, \d{4}\s+\d{1,2}:\d{2}:\d{2} [AP]M)(\s*\(.*\))?\s*$/;

export const imessage: Importer = {
  id: 'imessage',
  label: 'iMessage (imessage-exporter .txt)',
  extensions: ['.txt'],
  detect(text) {
    const lines = nonEmptyLines(text).slice(0, 300);
    const hits = lines.filter((l) => IMESSAGE_DATE.test(l)).length;
    return hits >= 2 && hits / lines.length > 0.15 ? 0.9 : 0;
  },
  parse(text) {
    const messages: RawMessage[] = [];
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const d = lines[i].match(IMESSAGE_DATE);
      if (!d || i + 1 >= lines.length) continue;
      const sender = lines[i + 1].trim();
      const body: string[] = [];
      let j = i + 2;
      while (j < lines.length && !IMESSAGE_DATE.test(lines[j])) {
        if (lines[j].trim()) body.push(lines[j].trim());
        j++;
      }
      messages.push({ sender, timestamp: toIso(d[1].replace(/\s+/g, ' ') + ' UTC'), text: body.join('\n') });
      i = j - 1;
    }
    return finish('imessage', messages, { selfHint: 'Me' });
  },
};

const STAMPED = /^\[?(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)\]?\s*(?:-\s*)?([^:\n]{1,60}?):\s(.*)$/;

export const timestampedText: Importer = {
  id: 'timestamped-text',
  label: 'Signal & timestamped text logs ([2024-01-05 21:15] Name: text)',
  extensions: ['.txt', '.md', '.log'],
  detect(text) {
    const lines = nonEmptyLines(text).slice(0, 200);
    const hits = lines.filter((l) => STAMPED.test(l)).length;
    return lines.length && hits / lines.length > 0.4 ? 0.8 : 0;
  },
  parse(text) {
    const messages: RawMessage[] = [];
    for (const l of text.split(/\r?\n/)) {
      const m = l.match(STAMPED);
      if (m) messages.push({ sender: m[2], timestamp: toIso(m[1].replace(' ', 'T'), true), text: m[3] });
      else if (messages.length && l.trim()) messages[messages.length - 1].text += `\n${l.trim()}`;
    }
    return finish('timestamped-text', messages);
  },
};

const COL = {
  time: /^(time|timestamp|date|datetime|sent|sent_at|created|created_at|date_time)$/i,
  sender: /^(sender|author|from|name|user|username|speaker|participant|sender_name)$/i,
  text: /^(text|message|content|body|msg|utterance)$/i,
};

export const genericCsv: Importer = {
  id: 'csv',
  label: 'Generic CSV / TSV (sender, text, optional timestamp)',
  extensions: ['.csv', '.tsv'],
  detect(text) {
    const head = text.split(/\r?\n/, 1)[0] ?? '';
    const sep = head.includes('\t') ? '\t' : ',';
    const cols = head.split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
    return cols.some((c) => COL.sender.test(c)) && cols.some((c) => COL.text.test(c)) ? 0.7 : 0;
  },
  parse(text) {
    const head = text.split(/\r?\n/, 1)[0] ?? '';
    const sep = head.includes('\t') ? '\t' : ',';
    const [header, ...rows] = parseDelimited(text, sep);
    const find = (re: RegExp) => header.findIndex((h) => re.test(h.trim()));
    const [it, is, ix] = [find(COL.time), find(COL.sender), find(COL.text)];
    return finish(
      'csv',
      rows.map((r) => ({ sender: r[is] ?? 'Unknown', timestamp: it >= 0 ? toIso(r[it], true) : null, text: r[ix] ?? '' }))
    );
  },
};

const PLAIN = /^([^:\n\d[][^:\n]{0,39}):\s+(.+)$/;

export const plainText: Importer = {
  id: 'plain-text',
  label: 'Plain text ("Name: message" per line, no timestamps)',
  extensions: ['.txt'],
  detect(text) {
    const lines = nonEmptyLines(text).slice(0, 200);
    const hits = lines.filter((l) => PLAIN.test(l)).length;
    return lines.length && hits / lines.length > 0.6 ? 0.3 : 0;
  },
  parse(text) {
    const messages: RawMessage[] = [];
    for (const l of text.split(/\r?\n/)) {
      const m = l.match(PLAIN);
      if (m) messages.push({ sender: m[1], timestamp: null, text: m[2] });
      else if (messages.length && l.trim()) messages[messages.length - 1].text += `\n${l.trim()}`;
    }
    const conv = finish('plain-text', messages);
    conv.warnings.push('No timestamps in this format: reply-timing signals are not available.');
    return conv;
  },
};

/**
 * Cadence Conversation Format (CCF) v1 — the open interchange format. Any app's export can be
 * converted to it (see docs/CONVERSATION_FORMAT.md and schemas/cadence-conversation.schema.json).
 */
export const cadence: Importer = {
  id: 'cadence',
  label: 'Cadence Conversation Format (.cadence.json)',
  extensions: ['.json', '.cadence.json'],
  detect(text) {
    const j = tryJson(text);
    return isObj(j) && j.format === 'cadence.conversation' ? 1 : 0;
  },
  parse(text) {
    const j = tryJson(text) as {
      title?: string;
      participants?: Array<{ id: string; name?: string; isSelf?: boolean }>;
      messages: Array<{ from: string; timestamp?: string | number; text: string; strategy?: string }>;
    };
    const names = new Map((j.participants ?? []).map((p) => [p.id, p.name || p.id]));
    const self = (j.participants ?? []).find((p) => p.isSelf);
    const messages = (Array.isArray(j.messages) ? j.messages : []).map((m) => ({
      sender: names.get(m.from) ?? String(m.from ?? 'Unknown'),
      timestamp: toIso(m.timestamp ?? null),
      text: String(m.text ?? ''),
      strategy: m.strategy,
    }));
    return finish('cadence', messages, { title: j.title, selfHint: self ? self.name || self.id : undefined });
  },
};

/** Ordered by specificity; detection picks the highest score. */
export const IMPORTERS: Importer[] = [
  cadence,
  meta,
  telegram,
  discordJson,
  googleChat,
  slack,
  discordCsv,
  androidSms,
  line,
  whatsapp,
  imessage,
  timestampedText,
  genericCsv,
  plainText,
];
