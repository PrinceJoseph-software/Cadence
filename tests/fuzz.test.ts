import { describe, expect, it } from 'vitest';
import { ACTION_STRATEGIES, ARCHETYPE_IDS, runBehaviorEngine } from '@/lib/behavior-engine/engine';
import { parseJsonChatExport, parseWhatsAppExport } from '@/lib/behavior-engine/parsers';
import type { ContextType, EngineConfig, MessageEvent } from '@/lib/behavior-engine/types';

// Small deterministic PRNG (mulberry32) so failures are reproducible.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = [
  'hello', 'WHY', '!!!', '???', 'not', 'very', 'kind of', 'maybe', "I'm", 'constructor', 'toString',
  '__proto__', 'hasOwnProperty', '我很开心', 'ありがとう', '정말', 'شكرا', 'peut-être', '😊', '😡', '💔',
  '‎', ' ', '\t', '\n', '--', "''", 'https://x.y/z', '1234567890', 'ok', 'k', 'É', 'ß',
  '\u0000', '\ud83d', 'null', 'undefined', 'NaN', 'Infinity',
];
const CONTEXTS: ContextType[] = ['casual', 'work', 'conflict', 'deep'];

function randomConversation(r: () => number): MessageEvent[] {
  const n = 1 + Math.floor(r() * 25);
  let t = Date.UTC(2026, 0, 1);
  return Array.from({ length: n }, (_, i) => {
    t += Math.floor(r() * 4 * 3600_000);
    const words = Array.from({ length: Math.floor(r() * 12) }, () => PIECES[Math.floor(r() * PIECES.length)]);
    const tsChoice = r();
    return {
      id: `f${i}`,
      sender: r() < 0.5 ? 'self' : 'other',
      senderName: 'x',
      timestamp: tsChoice < 0.05 ? 'garbage' : tsChoice < 0.08 ? '' : new Date(t).toISOString(),
      text: words.join(r() < 0.5 ? ' ' : ''),
      context: r() < 0.9 ? 'work' : CONTEXTS[Math.floor(r() * 4)],
      ...(r() < 0.1 ? { strategy: ACTION_STRATEGIES[Math.floor(r() * 6)] } : {}),
    } as MessageEvent;
  });
}

function randomConfig(r: () => number): EngineConfig {
  const wild = () => [NaN, Infinity, -Infinity, -5, 0, 1e9, r() * 2 - 1][Math.floor(r() * 7)];
  return {
    alphaShort: r() < 0.2 ? wild() : r(),
    alphaBase: r() < 0.2 ? wild() : r() * 0.5,
    driftWindow: r() < 0.2 ? wild() : 2 + Math.floor(r() * 10),
    laplaceLambda: r() < 0.2 ? wild() : r() * 5,
    goal: (['build_rapport', 'de_escalate', 'extract_clarity', 'maintain_equilibrium'] as const)[Math.floor(r() * 4)],
    language: (['en', 'zh', 'ar', 'de'] as const)[Math.floor(r() * 4)],
    formula: r() < 0.3 ? { arousalCapsWeight: wild(), engagementEffortWeight: wild() } : undefined,
    rewardOverrides: r() < 0.3 ? { receptive_warm: wild(), volatile_high_arousal: wild() } : undefined,
  };
}

describe('engine fuzzing', () => {
  it('never throws, never leaves [-1, 1] and never produces NaN (500 random cases)', () => {
    const r = rng(20261129);
    for (let k = 0; k < 500; k++) {
      const res = runBehaviorEngine(randomConversation(r), 'work', randomConfig(r));
      for (const s of res.snapshots) {
        for (const vec of [s.observation, s.shortTerm, s.baseline, s.driftVelocity]) {
          for (const v of Object.values(vec)) {
            expect(Number.isFinite(v)).toBe(true);
            expect(Math.abs(v)).toBeLessThanOrEqual(1 + 1e-12);
          }
        }
        expect(Number.isFinite(s.archetypeConfidence)).toBe(true);
        expect(ARCHETYPE_IDS).toContain(s.archetype);
      }
      if (res.recommendation) {
        for (const a of res.recommendation.rankedActions) expect(Number.isFinite(a.expectedUtility)).toBe(true);
        expect(res.recommendation.preferenceMargin).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('parsers never throw on random text', () => {
    const r = rng(7);
    for (let k = 0; k < 300; k++) {
      const lines = Array.from({ length: 1 + Math.floor(r() * 10) }, () => {
        const d = `${Math.floor(r() * 40)}/${Math.floor(r() * 40)}/${Math.floor(r() * 3000)}`;
        const body = PIECES[Math.floor(r() * PIECES.length)];
        return r() < 0.7 ? `${d}, ${Math.floor(r() * 30)}:${String(Math.floor(r() * 70)).padStart(2, '0')} - Sam: ${body}` : body;
      });
      expect(() => parseWhatsAppExport(lines.join('\n'), 'Alex', 'work')).not.toThrow();
      for (const ev of parseWhatsAppExport(lines.join('\n'), 'Alex', 'work')) {
        expect(Number.isFinite(new Date(ev.timestamp).getTime())).toBe(true);
      }
    }
    expect(parseJsonChatExport('[1, null, "x", {"text": 5}]', 'a', 'work')).toEqual([]);
  });
});
