import '@/lib/behavior-engine/engine-locales-all';
import { NextRequest, NextResponse } from 'next/server';
import { runBehaviorEngine } from '@/lib/behavior-engine/engine';
import {
  ApiError,
  checkApiKey,
  checkRateLimit,
  corsHeaders,
  errorResponse,
  parseEngineRequest,
  readJsonBody,
} from '@/lib/api/request';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

export async function POST(req: NextRequest) {
  try {
    checkApiKey(req);
    checkRateLimit(req);
    const body = await readJsonBody(req);
    const { events, context, config } = parseEngineRequest(body, 'rec');
    const result = runBehaviorEngine(events, context, config);
    if (!result.latestSnapshot || !result.recommendation) {
      throw new ApiError(400, 'At least one message from "other" in the selected context is required.');
    }

    return NextResponse.json(
      {
        context: result.context,
        goal: result.config.goal,
        customPolicyActive: result.customPolicyActive,
        warnings: result.warnings,
        plainOneLiner: result.recommendation.plainOneLiner,
        plainMoodLabel: result.recommendation.plainMoodLabel,
        plainTrendLabel: result.recommendation.plainTrendLabel,
        archetype: result.recommendation.currentArchetype,
        archetypeLabel: result.recommendation.currentArchetypeLabel,
        archetypeConfidence: result.latestSnapshot.archetypeConfidence,
        topAction: result.recommendation.topAction,
        topActionLabel: result.recommendation.topActionLabel,
        confidence: result.recommendation.confidence,
        expectedUtility: result.recommendation.expectedUtility,
        empiricalShare: result.recommendation.empiricalShare,
        preferenceMargin: result.recommendation.preferenceMargin,
        rules: result.recommendation.rules,
        shortTermState: result.latestSnapshot.shortTerm,
        baselineState: result.latestSnapshot.baseline,
        lsmScore: result.latestSnapshot.linguistic.lsmScore,
        diagnosticSummary: result.recommendation.diagnosticSummary,
        shiftAlerts: result.recommendation.shiftAlerts,
      },
      { status: 200, headers: corsHeaders(req) }
    );
  } catch (err) {
    return errorResponse(err, req);
  }
}
