import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { POST as analyze } from '@/app/api/v1/analyze/route';
import { POST as recommend } from '@/app/api/v1/recommend/route';
import { GET as health } from '@/app/api/v1/health/route';

const MESSAGES = [
  { sender: 'self', text: 'Can you send the report today?' },
  { sender: 'other', text: 'I am really frustrated, this is the third time!' },
];

function req(body: unknown, headers: Record<string, string> = {}) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return new NextRequest('http://localhost/api/v1/recommend', {
    method: 'POST',
    body: text,
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 250)}`, ...headers },
  });
}

describe('API validation (SEC-02 / BE-02)', () => {
  it('returns a recommendation for a valid payload', async () => {
    const res = await recommend(req({ messages: MESSAGES, goal: 'de_escalate' }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(typeof json.topAction).toBe('string');
    expect(Number.isFinite(json.expectedUtility)).toBe(true);
  });

  it.each([
    [{ messages: MESSAGES, alphaShort: 'x' }, 'alphaShort'],
    [{ messages: MESSAGES, rewardOverrides: { receptive_warm: 'abc' } }, 'rewardOverrides'],
    [{ messages: MESSAGES, formula: { engagementEffortWeight: 'x' } }, 'formula'],
    [{ messages: MESSAGES, formula: { notAWeight: 1 } }, 'formula'],
    [{ messages: [{ sender: 'other', text: 'hi', timestamp: 'garbage' }] }, 'timestamp'],
    [{ messages: [{ sender: 'bot', text: 'hi' }] }, 'sender'],
    [{ messages: MESSAGES, goal: 'win' }, 'goal'],
    [{ messages: MESSAGES, language: 'xx' }, 'language'],
    [{ messages: 'nope' }, 'messages'],
  ])('rejects invalid input %#', async (body, field) => {
    for (const handler of [analyze, recommend]) {
      const res = await handler(req(body));
      expect(res.status).toBe(400);
      expect((await res.json()).error).toContain(field);
    }
  });

  it('clamps out-of-range hyperparameters identically on both endpoints', async () => {
    const body = { messages: MESSAGES, alphaShort: 5, laplaceLambda: -100 };
    const a = await (await analyze(req(body))).json();
    const r = await (await recommend(req(body))).json();
    expect(a.config.alphaShort).toBe(0.95);
    expect(a.config.laplaceLambda).toBe(0.05);
    expect(r.shortTermState.valence).toBeLessThanOrEqual(1);
  });

  it('rejects malformed JSON without leaking parser internals', async () => {
    const res = await analyze(req('{bad'));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Request body must be valid JSON.');
  });
});

describe('API limits (SEC-01)', () => {
  it('rejects oversized bodies and message counts', async () => {
    const many = Array.from({ length: 1001 }, () => ({ sender: 'other', text: 'hi' }));
    expect((await analyze(req({ messages: many }))).status).toBe(400);
    const huge = { messages: [{ sender: 'other', text: 'x'.repeat(600_000) }] };
    expect((await analyze(req(huge))).status).toBe(413);
  });

  it('rate-limits per client', async () => {
    process.env.CADENCE_RATE_LIMIT_PER_MIN = '3';
    const ip = { 'x-forwarded-for': '192.0.2.77' };
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) statuses.push((await recommend(req({ messages: MESSAGES }, ip))).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
    delete process.env.CADENCE_RATE_LIMIT_PER_MIN;
  });

  it('enforces API keys when configured', async () => {
    process.env.CADENCE_API_KEYS = 'k1,k2';
    expect((await recommend(req({ messages: MESSAGES }))).status).toBe(401);
    expect((await recommend(req({ messages: MESSAGES }, { 'x-api-key': 'k2' }))).status).toBe(200);
    expect((await recommend(req({ messages: MESSAGES }, { authorization: 'Bearer k1' }))).status).toBe(200);
    delete process.env.CADENCE_API_KEYS;
  });

  it('only sends CORS headers for configured origins', async () => {
    const res = await recommend(req({ messages: MESSAGES }, { origin: 'https://evil.example' }));
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    process.env.CADENCE_ALLOWED_ORIGINS = 'https://app.example';
    const ok = await recommend(req({ messages: MESSAGES }, { origin: 'https://app.example' }));
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://app.example');
    delete process.env.CADENCE_ALLOWED_ORIGINS;
  });
});

describe('health (BE-08)', () => {
  it('runs an engine self-test', async () => {
    const res = await health(new NextRequest('http://localhost/api/v1/health'));
    expect(res.status).toBe(200);
    expect((await res.json()).engineSelfTest.ok).toBe(true);
  });
});

describe('auth and client identification hardening', () => {
  it('does not let a forged Sec-Fetch-Site header bypass API keys', async () => {
    process.env.CADENCE_API_KEYS = 'k1';
    const res = await recommend(req({ messages: MESSAGES }, { 'sec-fetch-site': 'same-origin' }));
    expect(res.status).toBe(401);
    delete process.env.CADENCE_API_KEYS;
  });

  it('rate-limits by the proxy-appended address, not a spoofed first X-Forwarded-For entry', async () => {
    const { clientIp } = await import('@/lib/api/request');
    const r = new NextRequest('http://localhost/x', { headers: { 'x-forwarded-for': '1.2.3.4, 203.0.113.9' } });
    expect(clientIp(r)).toBe('203.0.113.9');
    process.env.CADENCE_TRUSTED_PROXY_HOPS = '2';
    expect(clientIp(r)).toBe('1.2.3.4');
    delete process.env.CADENCE_TRUSTED_PROXY_HOPS;
  });
});

describe('universal import and group endpoints', () => {
  const EXPORT = '[2024-01-05 21:15] Sam: are we still on?\n[2024-01-05 21:17] Alex: yes!\n[2024-01-05 21:18] Kim: count me in\n[2024-01-05 21:20] Sam: great, see you all';

  it('POST /api/v1/import detects the format and returns roles', async () => {
    const { POST } = await import('@/app/api/v1/import/route');
    const res = await POST(req({ export: EXPORT, selfName: 'Alex' }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.format).toBe('timestamped-text');
    expect(json.messages.filter((m: { sender: string }) => m.sender === 'self')).toHaveLength(1);
  });

  it('/recommend accepts an export directly', async () => {
    const res = await recommend(req({ export: EXPORT, selfName: 'Alex', focus: 'Sam' }));
    expect(res.status).toBe(200);
  });

  it('POST /api/v1/group returns per-person analysis', async () => {
    const { POST } = await import('@/app/api/v1/group/route');
    const res = await POST(req({ export: EXPORT, selfName: 'Alex', context: 'casual' }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.participants).toHaveLength(3);
    expect(json.timeline).toHaveLength(4);
  });

  it('rejects unknown formats with a helpful message', async () => {
    const { POST } = await import('@/app/api/v1/import/route');
    const res = await POST(req({ export: 'just prose' }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/Cadence Conversation Format/);
  });
});
