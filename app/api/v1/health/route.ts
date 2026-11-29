import { NextResponse } from 'next/server';
import { DEFAULT_FORMULA_WEIGHTS } from '@/lib/behavior-engine/extractors';
import { ARCHETYPE_IDS, ACTION_STRATEGIES, REWARD_VECTORS } from '@/lib/behavior-engine/engine';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'BehaviorEngine API v1',
      endpoints: {
        health: 'GET /api/v1/health',
        analyze: 'POST /api/v1/analyze',
        recommend: 'POST /api/v1/recommend',
        exportPythonRepo: 'GET /api/export-repo',
      },
      contexts: ['casual', 'work', 'conflict', 'deep'],
      goals: Object.keys(REWARD_VECTORS),
      archetypes: ARCHETYPE_IDS,
      actions: ACTION_STRATEGIES,
      defaultFormulaWeights: DEFAULT_FORMULA_WEIGHTS,
      defaultHyperparameters: {
        alphaShort: 0.35,
        alphaBase: 0.05,
        driftWindow: 4,
        laplaceLambda: 1.0,
      },
    },
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
