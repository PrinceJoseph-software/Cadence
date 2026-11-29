import { describe, expect, it } from 'vitest';
import {
  ARCHETYPE_IDS,
  ACTION_STRATEGIES,
  classifyArchetype,
  runBehaviorEngine,
} from '@/lib/behavior-engine/engine';
import { PRESET_SCENARIOS } from '@/lib/behavior-engine/datasets';
import { getCalibrationConversations } from '@/lib/behavior-engine/calibration-corpus';
import type { ArchetypeId } from '@/lib/behavior-engine/types';
import { BASE_CONFIG, inUnitRange, msg } from './helpers';

const preset = (id: string) => PRESET_SCENARIOS.find((p) => p.id === id)!;

describe('classifier (MATH-04)', () => {
  it('maps each centroid to its own archetype', async () => {
    const { ARCHETYPE_META } = await import('@/lib/behavior-engine/engine');
    for (const id of ARCHETYPE_IDS) expect(classifyArchetype(ARCHETYPE_META[id].centroid).archetype).toBe(id);
  });

  it('depends on magnitude, not only direction', async () => {
    const { ARCHETYPE_META } = await import('@/lib/behavior-engine/engine');
    const warm = ARCHETYPE_META.receptive_warm.centroid;
    const faint = Object.fromEntries(Object.entries(warm).map(([k, v]) => [k, v * 0.05])) as unknown as typeof warm;
    // Cosine similarity called this "Receptive / Warm" with 82% confidence.
    expect(classifyArchetype(faint).archetype).not.toBe('receptive_warm');
    const r = classifyArchetype(faint);
    expect(Object.values(r.similarities).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });

  it('survives non-finite components', () => {
    const r = classifyArchetype({ valence: NaN, arousal: 0, engagement: 0, directness: 0, trust: 0 });
    expect(Number.isFinite(r.confidence)).toBe(true);
  });
});

describe('engine robustness', () => {
  it('is deterministic, including CJK input (MATH-01)', () => {
    const m = [msg('other', 0, '我很开心', { context: 'casual' })];
    const runs = Array.from({ length: 4 }, () =>
      runBehaviorEngine(m, 'casual', { ...BASE_CONFIG, language: 'zh' }).recommendation!.topAction
    );
    expect(new Set(runs).size).toBe(1);
  });

  it('never produces NaN from invalid timestamps and reports them (BE-01)', () => {
    const r = runBehaviorEngine(
      [
        msg('self', 0, 'Can you send the report?'),
        msg('other', 5, 'Sure, sending it now.'),
        msg('other', 6, 'Great, all done here.', { timestamp: 'not-a-date' }),
        msg('other', 20, 'Anything else needed?'),
      ],
      'work',
      BASE_CONFIG
    );
    for (const s of r.snapshots) {
      expect(inUnitRange({ ...s.shortTerm })).toBe(true);
      expect(Number.isFinite(s.temporal.latencyZScore)).toBe(true);
    }
    expect(r.warnings.length).toBe(1);
  });

  it('keeps every state in [-1, 1] even with out-of-range config (SEC-02)', () => {
    const r = runBehaviorEngine(preset('work_escalation').messages, 'work', {
      ...BASE_CONFIG,
      alphaShort: 5,
      alphaBase: -3,
      laplaceLambda: -100,
      driftWindow: 0.5,
      formula: { engagementEffortWeight: -50, arousalCapsWeight: Number.NaN },
      rewardOverrides: { receptive_warm: 1e9 } as Record<ArchetypeId, number>,
    });
    for (const s of r.snapshots) expect(inUnitRange({ ...s.shortTerm })).toBe(true);
    expect(Number.isFinite(r.recommendation!.expectedUtility)).toBe(true);
    expect(Math.abs(r.recommendation!.expectedUtility)).toBeLessThan(2);
  });

  it('produces normalised transition rows', () => {
    const r = runBehaviorEngine(preset('casual_withdrawal').messages, 'casual', BASE_CONFIG);
    for (const a of ACTION_STRATEGIES)
      for (const s of ARCHETYPE_IDS) {
        const sum = Object.values(r.transitions.probabilitiesByAction[a][s]).reduce((x, y) => x + y, 0);
        expect(sum).toBeCloseTo(1, 12);
      }
    expect(r.recommendation!.empiricalShare).toBeGreaterThanOrEqual(0);
    expect(r.recommendation!.empiricalShare).toBeLessThan(1);
  });

  it('does not credit transitions without a reply to any action (MATH-14)', () => {
    const r = runBehaviorEngine(
      [msg('other', 0, 'hello'), msg('other', 1, 'are you there?'), msg('other', 2, 'ping')],
      'work',
      BASE_CONFIG
    );
    let credited = 0;
    for (const a of ACTION_STRATEGIES)
      for (const s of ARCHETYPE_IDS)
        credited += Object.values(r.transitions.countsByAction[a][s]).reduce((x, y) => x + y, 0);
    expect(credited).toBe(0);
    expect(r.transitions.unattributedTransitions).toBe(2);
  });

  it('runs in linear time (SEC-01)', () => {
    const big = Array.from({ length: 1000 }, (_, i) =>
      msg(i % 2 ? 'self' : 'other', i, 'Thanks for the update, I think we should maybe review the plan tomorrow?')
    );
    const started = performance.now();
    runBehaviorEngine(big, 'work', BASE_CONFIG);
    expect(performance.now() - started).toBeLessThan(1500);
  });
});

describe('golden scenarios (VAL-01)', () => {
  it('detects the escalation in the flagship preset and recommends de-escalation', () => {
    const r = runBehaviorEngine(preset('work_escalation').messages, 'work', { ...BASE_CONFIG, goal: 'de_escalate' });
    expect(r.latestSnapshot!.archetype).toBe('volatile_high_arousal');
    expect(r.recommendation!.topAction).toBe('deescalate_anchor');
    expect(r.recommendation!.rankedActions.at(-1)!.action).toBe('playful_reframe');
  });

  it('reads the repair conversation as moving from guarded to warmer', () => {
    const r = runBehaviorEngine(preset('deep_repair').messages, 'deep', BASE_CONFIG);
    expect(r.snapshots[0].archetype).toBe('guarded_defensive');
    // The last message itself reads as warm; the smoothed mood has left the guarded/negative states.
    expect(classifyArchetype(r.latestSnapshot!.observation).archetype).toBe('receptive_warm');
    expect(['receptive_warm', 'analytical_neutral']).toContain(r.latestSnapshot!.archetype);
    expect(r.latestSnapshot!.shortTerm.valence).toBeGreaterThan(r.snapshots[0].shortTerm.valence);
  });

  it('reads the slow fade as pulling back (guarded or withdrawn), not warm', () => {
    const r = runBehaviorEngine(preset('casual_withdrawal').messages, 'casual', BASE_CONFIG);
    expect(['withdrawn_low_bandwidth', 'guarded_defensive']).toContain(r.latestSnapshot!.archetype);
  });

  it('classifies at least 80% of labelled seed messages correctly from their observation', () => {
    let total = 0;
    let correct = 0;
    for (const conv of getCalibrationConversations()) {
      const r = runBehaviorEngine(conv.messages, conv.context, BASE_CONFIG);
      for (const s of r.snapshots) {
        const label = conv.labels[s.messageId];
        if (!label) continue;
        total += 1;
        if (classifyArchetype(s.observation).archetype === label) correct += 1;
      }
    }
    expect(total).toBeGreaterThanOrEqual(40);
    expect(correct / total).toBeGreaterThanOrEqual(0.8);
  });

  it('keeps the summary coherent with the detected state (UX-01)', () => {
    const r = runBehaviorEngine(preset('work_escalation').messages, 'work', { ...BASE_CONFIG, goal: 'de_escalate' });
    expect(r.recommendation!.plainOneLiner.toLowerCase()).not.toContain('matter-of-fact');
  });
});

describe('policy equation', () => {
  it('reports per-term contributions that sum to the total score (MATH-18)', async () => {
    const { evaluatePolicyEquation } = await import('@/lib/behavior-engine/policy-sandbox');
    const r = runBehaviorEngine(preset('work_escalation').messages, 'work', BASE_CONFIG);
    const terms = [
      { id: 'a', operator: '+' as const, coefficient: 1, variable: 'markov_utility' as const, targetAction: 'auto' as const },
      { id: 'b', operator: '*' as const, coefficient: 0.5, variable: 'arousal' as const, targetAction: 'auto' as const },
      { id: 'c', operator: '-' as const, coefficient: 0.3, variable: 'trust' as const, targetAction: 'auto' as const },
    ];
    for (const action of ACTION_STRATEGIES) {
      const ev = evaluatePolicyEquation(terms, action, 0.4, r.latestSnapshot);
      const sum = ev.termContributions.reduce((acc, c) => acc + c.contribution, 0);
      expect(sum).toBeCloseTo(ev.totalScore, 12);
    }
  });

  it('does not report an equation that is not applied (MATH-19)', () => {
    const r = runBehaviorEngine(preset('work_escalation').messages, 'work', BASE_CONFIG);
    expect(r.customPolicyActive).toBe(false);
    expect(r.effectivePolicyTerms).toEqual([]);
  });
});
