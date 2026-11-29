import '@/lib/behavior-engine/engine-locales-all';
import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_FORMULA_WEIGHTS } from '@/lib/behavior-engine/extractors';
import {
  ARCHETYPE_IDS,
  ACTION_STRATEGIES,
  REWARD_VECTORS,
  runBehaviorEngine,
} from '@/lib/behavior-engine/engine';
import { API_LIMITS, corsHeaders } from '@/lib/api/request';
import { DEFAULT_HYPERPARAMETERS } from '@/lib/behavior-engine/validation';

/** Liveness + readiness: runs a tiny fixture through the engine and reports whether it worked. */
function engineSelfTest(): { ok: boolean; ms: number } {
  const started = Date.now();
  try {
    const r = runBehaviorEngine(
      [
        { id: 'h1', sender: 'self', senderName: 'You', timestamp: '2026-01-01T09:00:00Z', text: 'Can you review this today?', context: 'work' },
        { id: 'h2', sender: 'other', senderName: 'P', timestamp: '2026-01-01T09:05:00Z', text: 'Sure, sending notes shortly.', context: 'work' },
      ],
      'work',
      { ...DEFAULT_HYPERPARAMETERS, goal: 'build_rapport' }
    );
    const s = r.latestSnapshot?.shortTerm;
    const ok =
      !!r.recommendation &&
      !!s &&
      Object.values(s).every((v) => Number.isFinite(v) && v >= -1 && v <= 1);
    return { ok, ms: Date.now() - started };
  } catch {
    return { ok: false, ms: Date.now() - started };
  }
}

export async function GET(req: NextRequest) {
  const selfTest = engineSelfTest();
  return NextResponse.json(
    {
      status: selfTest.ok ? 'ok' : 'degraded',
      service: 'Cadence BehaviorEngine API v1',
      engineSelfTest: selfTest,
      endpoints: {
        health: 'GET /api/v1/health',
        analyze: 'POST /api/v1/analyze',
        recommend: 'POST /api/v1/recommend',
        exportPythonRepo: 'GET /api/export-repo',
      },
      limits: API_LIMITS,
      contexts: ['casual', 'work', 'conflict', 'deep'],
      goals: Object.keys(REWARD_VECTORS),
      archetypes: ARCHETYPE_IDS,
      actions: ACTION_STRATEGIES,
      defaultFormulaWeights: DEFAULT_FORMULA_WEIGHTS,
      defaultHyperparameters: DEFAULT_HYPERPARAMETERS,
    },
    { status: selfTest.ok ? 200 : 503, headers: corsHeaders(req) }
  );
}
