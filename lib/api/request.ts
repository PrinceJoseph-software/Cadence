import { NextRequest, NextResponse } from 'next/server';
import { isValidLanguageCode } from '@/lib/behavior-engine/i18n-core';
import { importConversation, toEvents } from '@/lib/behavior-engine/importers';
import { parseWhatsAppExport } from '@/lib/behavior-engine/parsers';
import { sanitizePolicyTerms } from '@/lib/behavior-engine/policy-sandbox';
import type {
  ActionStrategyId,
  ContextType,
  EngineConfig,
  MessageEvent,
  PolicyGoal,
} from '@/lib/behavior-engine/types';
import {
  ARCHETYPE_ID_LIST,
  DEFAULT_HYPERPARAMETERS,
  FORMULA_WEIGHT_BOUNDS,
  HYPERPARAMETER_BOUNDS,
  VALID_GOALS,
  clampValue,
  sanitizeFormulaWeights,
  sanitizeRewardOverrides,
} from '@/lib/behavior-engine/validation';

/** Hard limits that keep a single request bounded in CPU time and memory. */
export const API_LIMITS = {
  maxBodyBytes: 512 * 1024,
  maxMessages: 1000,
  maxMessageChars: 5000,
  maxWhatsappChars: 500_000,
  maxNameChars: 128,
  maxIdChars: 64,
};

const VALID_CONTEXTS = new Set<ContextType>(['casual', 'work', 'conflict', 'deep']);
const ACTION_IDS: ActionStrategyId[] = [
  'validate_empathize',
  'direct_clarify',
  'mirror_pace',
  'strategic_space',
  'deescalate_anchor',
  'playful_reframe',
];

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

// ------------------------------------------------------------------------------------------
// CORS / auth / rate limiting
// ------------------------------------------------------------------------------------------

/**
 * CORS: same-origin only by default. Set CADENCE_ALLOWED_ORIGINS to a comma-separated list of
 * origins, or "*" to allow any origin.
 */
export function corsHeaders(req: NextRequest | null): Record<string, string> {
  const configured = (process.env.CADENCE_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
    Vary: 'Origin',
  };
  if (configured.includes('*')) {
    headers['Access-Control-Allow-Origin'] = '*';
  } else {
    const origin = req?.headers.get('origin');
    if (origin && configured.includes(origin)) headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

/**
 * Optional API-key authentication. When CADENCE_API_KEYS (comma-separated) is set, every request
 * must send one of the keys as `Authorization: Bearer <key>` or `X-API-Key: <key>`.
 * (There is deliberately no "same-origin" exemption: headers such as Sec-Fetch-Site are only
 * trustworthy from browsers and are trivially forged by other clients.)
 */
export function checkApiKey(req: NextRequest): void {
  const keys = (process.env.CADENCE_API_KEYS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (keys.length === 0) return;
  const auth = req.headers.get('authorization') ?? '';
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const key = req.headers.get('x-api-key')?.trim() || bearer;
  if (!key || !keys.some((k) => timingSafeEqual(k, key))) {
    throw new ApiError(401, 'Missing or invalid API key.');
  }
}

/** Constant-time string comparison (avoids leaking key prefixes through response timing). */
function timingSafeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  const n = Math.max(ea.length, eb.length);
  for (let i = 0; i < n; i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

/**
 * Client IP for rate limiting. X-Forwarded-For is client-controlled except for the entries that
 * your own proxies append, so we take the entry CADENCE_TRUSTED_PROXY_HOPS (default 1) positions
 * from the right — the address seen by the outermost trusted proxy.
 */
export function clientIp(req: NextRequest): string {
  const hops = Math.max(1, Number(process.env.CADENCE_TRUSTED_PROXY_HOPS ?? 1) || 1);
  const chain = (req.headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (chain.length > 0) return chain[Math.max(0, chain.length - hops)];
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

const RATE_WINDOW_MS = 60_000;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Best-effort fixed-window rate limit per client IP (per server instance). Configure with
 * CADENCE_RATE_LIMIT_PER_MIN (default 60, 0 disables). Use an edge/CDN limiter in production too.
 */
export function checkRateLimit(req: NextRequest): void {
  const limit = Number(process.env.CADENCE_RATE_LIMIT_PER_MIN ?? 60);
  if (!Number.isFinite(limit) || limit <= 0) return;
  const ip = clientIp(req);
  const now = Date.now();
  if (rateBuckets.size > 10_000) {
    for (const [k, v] of rateBuckets) if (v.resetAt <= now) rateBuckets.delete(k);
  }
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }
  bucket.count += 1;
  if (bucket.count > limit) throw new ApiError(429, 'Rate limit exceeded. Try again in a minute.');
}

/** Reads and parses a JSON body, enforcing the size limit before parsing. */
export async function readJsonBody(req: NextRequest): Promise<unknown> {
  const declared = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declared) && declared > API_LIMITS.maxBodyBytes) {
    throw new ApiError(413, `Request body exceeds ${API_LIMITS.maxBodyBytes} bytes.`);
  }
  const text = await req.text();
  if (new TextEncoder().encode(text).length > API_LIMITS.maxBodyBytes) {
    throw new ApiError(413, `Request body exceeds ${API_LIMITS.maxBodyBytes} bytes.`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, 'Request body must be valid JSON.');
  }
}

// ------------------------------------------------------------------------------------------
// Payload validation
// ------------------------------------------------------------------------------------------

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function optionalString(obj: Record<string, unknown>, key: string, max: number): string | undefined {
  const v = obj[key];
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'string') throw new ApiError(400, `"${key}" must be a string.`);
  if (v.length > max) throw new ApiError(400, `"${key}" exceeds ${max} characters.`);
  return v;
}

function optionalFiniteNumber(obj: Record<string, unknown>, key: string): number | undefined {
  const v = obj[key];
  if (v === undefined || v === null) return undefined;
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new ApiError(400, `"${key}" must be a finite number.`);
  }
  return v;
}

function validateNumericMap(
  raw: unknown,
  name: string,
  allowedKeys: readonly string[]
): void {
  if (raw === undefined || raw === null) return;
  if (!isPlainObject(raw)) throw new ApiError(400, `"${name}" must be an object.`);
  for (const [k, v] of Object.entries(raw)) {
    if (!allowedKeys.includes(k)) throw new ApiError(400, `"${name}.${k}" is not a recognised key.`);
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new ApiError(400, `"${name}.${k}" must be a finite number.`);
    }
  }
}

export interface ParsedEngineRequest {
  events: MessageEvent[];
  context: ContextType;
  config: EngineConfig;
}

/** Validates an /analyze or /recommend payload. Throws ApiError(400) with a precise message. */
export function parseEngineRequest(body: unknown, idPrefix: string): ParsedEngineRequest {
  if (!isPlainObject(body)) throw new ApiError(400, 'Request body must be a JSON object.');

  const rawContext = body.context;
  if (rawContext !== undefined && !VALID_CONTEXTS.has(rawContext as ContextType)) {
    throw new ApiError(400, '"context" must be one of casual, work, conflict, deep.');
  }
  const context: ContextType = (rawContext as ContextType) ?? 'work';

  const rawGoal = body.goal;
  if (rawGoal !== undefined && !VALID_GOALS.has(rawGoal as PolicyGoal)) {
    throw new ApiError(
      400,
      '"goal" must be one of build_rapport, de_escalate, extract_clarity, maintain_equilibrium.'
    );
  }
  const goal: PolicyGoal = (rawGoal as PolicyGoal) ?? 'build_rapport';

  if (body.language !== undefined && !isValidLanguageCode(body.language)) {
    throw new ApiError(400, '"language" must be one of en, es, fr, de, pt, it, ja, zh, ko, ar.');
  }

  let events: MessageEvent[] = [];
  if (typeof body.export === 'string' && body.export.trim().length > 0) {
    if (body.export.length > API_LIMITS.maxWhatsappChars) {
      throw new ApiError(413, `"export" exceeds ${API_LIMITS.maxWhatsappChars} characters.`);
    }
    for (const k of ['format', 'selfName', 'focus'] as const) {
      if (body[k] !== undefined && typeof body[k] !== 'string') throw new ApiError(400, `"${k}" must be a string.`);
    }
    try {
      const conv = importConversation(body.export, { format: body.format as string | undefined });
      events = toEvents(conv, {
        selfName: body.selfName as string | undefined,
        focus: body.focus as string | undefined,
        context,
      }).events;
    } catch (err) {
      throw new ApiError(400, err instanceof Error ? err.message : 'Could not parse the export.');
    }
  }
  const whatsappText = optionalString(body, 'whatsappText', API_LIMITS.maxWhatsappChars);
  if (events.length > 0) {
    // already parsed from `export`
  } else if (whatsappText !== undefined && whatsappText.trim().length > 0) {
    const selfName = optionalString(body, 'selfName', API_LIMITS.maxNameChars) ?? 'You';
    const dateOrder = body.dateOrder;
    if (dateOrder !== undefined && !['auto', 'DMY', 'MDY', 'YMD'].includes(dateOrder as string)) {
      throw new ApiError(400, '"dateOrder" must be one of auto, DMY, MDY, YMD.');
    }
    const otherName = optionalString(body, 'otherName', API_LIMITS.maxNameChars);
    events = parseWhatsAppExport(whatsappText, selfName, context, {
      dateOrder: (dateOrder as 'auto' | 'DMY' | 'MDY' | 'YMD' | undefined) ?? 'auto',
      otherName,
    });
  } else if (body.messages !== undefined) {
    if (!Array.isArray(body.messages)) throw new ApiError(400, '"messages" must be an array.');
    if (body.messages.length > API_LIMITS.maxMessages) {
      throw new ApiError(400, `"messages" may contain at most ${API_LIMITS.maxMessages} items.`);
    }
    const baseMs = Date.UTC(2026, 0, 1, 9, 0, 0);
    events = body.messages.map((raw, idx) => {
      if (!isPlainObject(raw)) throw new ApiError(400, `messages[${idx}] must be an object.`);
      if (raw.sender !== 'self' && raw.sender !== 'other') {
        throw new ApiError(400, `messages[${idx}].sender must be "self" or "other".`);
      }
      if (typeof raw.text !== 'string' || raw.text.trim().length === 0) {
        throw new ApiError(400, `messages[${idx}].text must be a non-empty string.`);
      }
      if (raw.text.length > API_LIMITS.maxMessageChars) {
        throw new ApiError(400, `messages[${idx}].text exceeds ${API_LIMITS.maxMessageChars} characters.`);
      }
      const id = optionalString(raw, 'id', API_LIMITS.maxIdChars);
      const senderName = optionalString(raw, 'senderName', API_LIMITS.maxNameChars);
      const timestamp = optionalString(raw, 'timestamp', 64);
      if (timestamp !== undefined && !Number.isFinite(new Date(timestamp).getTime())) {
        throw new ApiError(400, `messages[${idx}].timestamp is not a valid ISO-8601 date.`);
      }
      const strategy = raw.strategy;
      if (strategy !== undefined && !ACTION_IDS.includes(strategy as ActionStrategyId)) {
        throw new ApiError(400, `messages[${idx}].strategy is not a valid action strategy.`);
      }
      if (strategy !== undefined && raw.sender !== 'self') {
        throw new ApiError(400, `messages[${idx}].strategy is only allowed on "self" messages.`);
      }
      const msgContext = raw.context;
      if (msgContext !== undefined && !VALID_CONTEXTS.has(msgContext as ContextType)) {
        throw new ApiError(400, `messages[${idx}].context is not a valid context.`);
      }
      return {
        id: id || `${idPrefix}_${idx + 1}`,
        sender: raw.sender,
        senderName: senderName || (raw.sender === 'self' ? 'You' : 'Participant'),
        timestamp: timestamp ?? new Date(baseMs + idx * 5 * 60_000).toISOString(),
        text: raw.text.trim(),
        context: (msgContext as ContextType) ?? context,
        ...(strategy !== undefined ? { strategy: strategy as ActionStrategyId } : {}),
      };
    });
  }

  if (events.length > API_LIMITS.maxMessages) {
    throw new ApiError(400, `The conversation may contain at most ${API_LIMITS.maxMessages} messages.`);
  }
  if (events.length === 0) {
    throw new ApiError(
      400,
      'Provide either a non-empty "messages" array or a valid "whatsappText" export string.'
    );
  }

  validateNumericMap(body.formula, 'formula', Object.keys(FORMULA_WEIGHT_BOUNDS));
  validateNumericMap(body.rewardOverrides, 'rewardOverrides', ARCHETYPE_ID_LIST);

  const hyper = (key: keyof typeof HYPERPARAMETER_BOUNDS): number => {
    const v = optionalFiniteNumber(body, key);
    if (v === undefined) return DEFAULT_HYPERPARAMETERS[key];
    const [min, max] = HYPERPARAMETER_BOUNDS[key];
    const c = clampValue(v, min, max);
    return key === 'driftWindow' ? Math.round(c) : c;
  };

  const config: EngineConfig = {
    alphaShort: hyper('alphaShort'),
    alphaBase: hyper('alphaBase'),
    driftWindow: hyper('driftWindow'),
    laplaceLambda: hyper('laplaceLambda'),
    goal,
    language: isValidLanguageCode(body.language) ? body.language : 'en',
    formula: sanitizeFormulaWeights(body.formula),
    rewardOverrides: sanitizeRewardOverrides(body.rewardOverrides),
    customPolicyTerms: sanitizePolicyTerms(body.customPolicyTerms),
  };

  return { events, context, config };
}

/** Converts any thrown error into a JSON response without leaking internal details. */
export function errorResponse(err: unknown, req: NextRequest): NextResponse {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message }, { status: err.status, headers: corsHeaders(req) });
  }
  console.error('[cadence-api] unexpected error', err);
  return NextResponse.json(
    { error: 'Internal error while processing the request.' },
    { status: 500, headers: corsHeaders(req) }
  );
}
