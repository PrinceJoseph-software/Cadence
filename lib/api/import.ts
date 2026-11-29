import { ApiError, API_LIMITS } from '@/lib/api/request';
import { importConversation, toEvents } from '@/lib/behavior-engine/importers';
import type { ContextType, MessageEvent } from '@/lib/behavior-engine/types';

const VALID_CONTEXTS = new Set<ContextType>(['casual', 'work', 'conflict', 'deep']);

/** Validates an `{ export, format?, selfName?, focus?, context?, dateOrder? }` payload. */
export function parseExportPayload(body: Record<string, unknown>): {
  events: MessageEvent[];
  context: ContextType;
  formatId: string;
  participants: string[];
  warnings: string[];
} {
  const text = body.export;
  if (typeof text !== 'string' || !text.trim()) throw new ApiError(400, '"export" must be a non-empty string.');
  if (text.length > API_LIMITS.maxWhatsappChars) throw new ApiError(413, `"export" exceeds ${API_LIMITS.maxWhatsappChars} characters.`);
  const context = (body.context ?? 'casual') as ContextType;
  if (!VALID_CONTEXTS.has(context)) throw new ApiError(400, '"context" must be one of casual, work, conflict, deep.');
  for (const k of ['format', 'selfName', 'focus', 'dateOrder'] as const) {
    if (body[k] !== undefined && typeof body[k] !== 'string') throw new ApiError(400, `"${k}" must be a string.`);
  }
  let conv;
  try {
    conv = importConversation(text, {
      format: body.format as string | undefined,
      dateOrder: body.dateOrder as 'auto' | 'DMY' | 'MDY' | 'YMD' | undefined,
    });
  } catch (err) {
    throw new ApiError(400, err instanceof Error ? err.message : 'Could not parse the export.');
  }
  const { events, warnings } = toEvents(conv, {
    selfName: body.selfName as string | undefined,
    focus: body.focus as string | undefined,
    context,
  });
  if (events.length > API_LIMITS.maxMessages) {
    throw new ApiError(400, `The conversation may contain at most ${API_LIMITS.maxMessages} messages.`);
  }
  if (!events.length) throw new ApiError(400, 'No messages were found in the export.');
  return { events, context, formatId: conv.formatId, participants: conv.participants, warnings };
}
