import type { ContextType, MessageEvent } from '../types';
import { IMPORTERS, toIso } from './formats';
import type { Importer, RawConversation, RawMessage } from './types';

export type { Importer, RawConversation, RawMessage } from './types';
export { IMPORTERS } from './formats';

/** Generic JSON: an array (or {messages: [...]}) of objects with sender-like and text-like keys. */
const genericJson: Importer = {
  id: 'json',
  label: 'Generic JSON (array of {sender, text, timestamp})',
  extensions: ['.json'],
  detect(text) {
    try {
      const j = JSON.parse(text);
      const arr = Array.isArray(j) ? j : Array.isArray(j?.messages) ? j.messages : null;
      const first = arr?.find((x: unknown) => x && typeof x === 'object');
      return first && ('text' in first || 'content' in first || 'message' in first) ? 0.5 : 0;
    } catch {
      return 0;
    }
  },
  parse(text) {
    const j = JSON.parse(text);
    const arr: Array<Record<string, unknown>> = Array.isArray(j) ? j : j.messages;
    const messages: RawMessage[] = arr
      .filter((m) => m && typeof m === 'object')
      .map((m) => {
        const author = m.author as { name?: string } | string | undefined;
        const raw = m.text ?? m.content ?? m.message ?? m.body ?? '';
        return {
          sender: String(
            m.sender ?? m.from ?? m.senderName ?? m.sender_name ?? m.name ?? m.user ?? (typeof author === 'object' ? author?.name : author) ?? 'Unknown'
          ),
          timestamp: toIso((m.timestamp ?? m.date_unixtime ?? m.date ?? m.time ?? m.created_at ?? null) as string, true),
          text: Array.isArray(raw)
            ? raw.map((p) => (typeof p === 'string' ? p : (p as { text?: string })?.text ?? '')).join('')
            : String(raw),
        };
      });
    const counts = new Map<string, number>();
    messages.forEach((m) => counts.set(m.sender, (counts.get(m.sender) ?? 0) + 1));
    return {
      formatId: 'json',
      participants: Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([n]) => n),
      messages: messages.filter((m) => m.text.trim()),
      warnings: [],
    };
  },
};

export const ALL_IMPORTERS: Importer[] = [...IMPORTERS, genericJson];

export interface DetectedFormat {
  importer: Importer;
  confidence: number;
}

/** Scores every importer and returns the best match (or null when nothing recognises the text). */
export function detectFormat(text: string, fileName?: string): DetectedFormat | null {
  let best: DetectedFormat | null = null;
  for (const importer of ALL_IMPORTERS) {
    let c = 0;
    try {
      c = importer.detect(text, fileName);
    } catch {
      c = 0;
    }
    if (c > 0 && (!best || c > best.confidence)) best = { importer, confidence: c };
  }
  return best;
}

/** Parses an export with an explicit importer id, or by auto-detection ('auto'). */
export function importConversation(
  text: string,
  options: { format?: string; fileName?: string; dateOrder?: 'auto' | 'DMY' | 'MDY' | 'YMD' } = {}
): RawConversation {
  const importer =
    options.format && options.format !== 'auto'
      ? ALL_IMPORTERS.find((i) => i.id === options.format)
      : detectFormat(text, options.fileName)?.importer;
  if (!importer) {
    throw new Error(
      'Unrecognised export format. Convert it to the Cadence Conversation Format (docs/CONVERSATION_FORMAT.md) or a CSV with sender,text,timestamp columns.'
    );
  }
  return importer.parse(text, { dateOrder: options.dateOrder });
}

export interface RoleOptions {
  /** your name in the export (case-insensitive); defaults to the export's own hint */
  selfName?: string;
  /** keep only you + this participant (one-to-one analysis of a group chat) */
  focus?: string;
  context: ContextType;
}

/**
 * Assigns roles and fills missing timestamps (one minute after the previous message, keeping order),
 * producing MessageEvents for the engine. Every non-self participant is kept unless `focus` is set,
 * so group analysis sees everyone.
 */
export function toEvents(conv: RawConversation, opts: RoleOptions): { events: MessageEvent[]; warnings: string[] } {
  const self = (opts.selfName ?? conv.selfHint ?? '').trim().toLowerCase();
  const focus = opts.focus?.trim().toLowerCase();
  const warnings = [...conv.warnings];
  let last = Date.UTC(2026, 0, 1);
  let filled = 0;
  const events: MessageEvent[] = [];
  conv.messages.forEach((m, i) => {
    const isSelf = self.length > 0 && m.sender.trim().toLowerCase() === self;
    if (focus && !isSelf && m.sender.trim().toLowerCase() !== focus) return;
    let ts = m.timestamp ? new Date(m.timestamp).getTime() : NaN;
    if (!Number.isFinite(ts)) {
      ts = last + 60_000;
      filled++;
    }
    last = ts;
    events.push({
      id: `${conv.formatId}_${i + 1}`,
      sender: isSelf ? 'self' : 'other',
      senderName: m.sender,
      timestamp: new Date(ts).toISOString(),
      text: m.text,
      context: opts.context,
      ...(isSelf && m.strategy ? { strategy: m.strategy as MessageEvent['strategy'] } : {}),
    });
  });
  if (filled > 0) warnings.push(`${filled} message(s) had no timestamp; they were spaced one minute apart.`);
  if (!events.some((e) => e.sender === 'self') && self) warnings.push(`"${opts.selfName}" does not appear in this export.`);
  return { events, warnings };
}

/** Serialises a conversation to the open Cadence Conversation Format (v1). */
export function toCadenceFormat(events: MessageEvent[], title?: string): string {
  const ids = new Map<string, string>();
  const participants: Array<{ id: string; name: string; isSelf: boolean }> = [];
  for (const e of events) {
    if (!ids.has(e.senderName)) {
      const id = `p${ids.size + 1}`;
      ids.set(e.senderName, id);
      participants.push({ id, name: e.senderName, isSelf: e.sender === 'self' });
    }
  }
  return JSON.stringify(
    {
      format: 'cadence.conversation',
      version: 1,
      ...(title ? { title } : {}),
      participants,
      messages: events.map((e) => ({
        from: ids.get(e.senderName),
        timestamp: e.timestamp,
        text: e.text,
        ...(e.strategy ? { strategy: e.strategy } : {}),
      })),
    },
    null,
    2
  );
}
