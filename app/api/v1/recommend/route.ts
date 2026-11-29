import { NextRequest, NextResponse } from 'next/server';
import { isValidLanguageCode } from '@/lib/behavior-engine/i18n';
import { runBehaviorEngine } from '@/lib/behavior-engine/engine';
import { parseWhatsAppExport } from '@/lib/behavior-engine/parsers';
import { sanitizePolicyTerms } from '@/lib/behavior-engine/policy-sandbox';
import type {
  ArchetypeId,
  ContextType,
  EngineConfig,
  FormulaWeights,
  LanguageCode,
  MessageEvent,
  PolicyEquationTerm,
  PolicyGoal,
} from '@/lib/behavior-engine/types';

const VALID_CONTEXTS = new Set<ContextType>(['casual', 'work', 'conflict', 'deep']);
const VALID_GOALS = new Set<PolicyGoal>([
  'build_rapport',
  'de_escalate',
  'extract_clarity',
  'maintain_equilibrium',
]);

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages?: Array<{
        id?: string;
        sender: 'self' | 'other';
        senderName?: string;
        timestamp?: string;
        text: string;
        context?: ContextType;
      }>;
      whatsappText?: string;
      selfName?: string;
      context?: ContextType;
      goal?: PolicyGoal;
      language?: LanguageCode;
      alphaShort?: number;
      alphaBase?: number;
      driftWindow?: number;
      laplaceLambda?: number;
      formula?: Partial<FormulaWeights>;
      rewardOverrides?: Partial<Record<ArchetypeId, number>>;
      customPolicyTerms?: PolicyEquationTerm[];
    };

    const context: ContextType =
      body.context && VALID_CONTEXTS.has(body.context) ? body.context : 'work';
    const goal: PolicyGoal =
      body.goal && VALID_GOALS.has(body.goal) ? body.goal : 'build_rapport';

    let events: MessageEvent[] = [];
    if (typeof body.whatsappText === 'string' && body.whatsappText.trim().length > 0) {
      events = parseWhatsAppExport(body.whatsappText, body.selfName || 'You', context);
    } else if (Array.isArray(body.messages)) {
      const baseMs = Date.UTC(2026, 10, 28, 9, 0, 0);
      events = body.messages
        .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
        .map((m, idx) => ({
          id: m.id || `rec_${idx + 1}`,
          sender: m.sender === 'self' ? 'self' : 'other',
          senderName: m.senderName || (m.sender === 'self' ? 'You' : 'Participant'),
          timestamp: m.timestamp || new Date(baseMs + idx * 5 * 60_000).toISOString(),
          text: m.text.trim(),
          context: m.context && VALID_CONTEXTS.has(m.context) ? m.context : context,
        }));
    }

    const config: EngineConfig = {
      alphaShort: typeof body.alphaShort === 'number' ? body.alphaShort : 0.35,
      alphaBase: typeof body.alphaBase === 'number' ? body.alphaBase : 0.05,
      driftWindow: typeof body.driftWindow === 'number' ? body.driftWindow : 4,
      laplaceLambda: typeof body.laplaceLambda === 'number' ? body.laplaceLambda : 1.0,
      goal,
      language: isValidLanguageCode(body.language) ? body.language : 'en',
      formula: body.formula,
      rewardOverrides: body.rewardOverrides,
      customPolicyTerms: sanitizePolicyTerms(body.customPolicyTerms),
    };

    const result = runBehaviorEngine(events, context, config);
    if (!result.latestSnapshot || !result.recommendation) {
      return NextResponse.json(
        { error: 'At least one message from "other" is required to generate a policy.' },
        { status: 400, headers: corsHeaders() }
      );
    }

    return NextResponse.json(
      {
        context: result.context,
        goal: result.config.goal,
        customPolicyActive: result.customPolicyActive,
        plainOneLiner: result.recommendation.plainOneLiner,
        plainMoodLabel: result.recommendation.plainMoodLabel,
        plainTrendLabel: result.recommendation.plainTrendLabel,
        archetype: result.recommendation.currentArchetype,
        archetypeLabel: result.recommendation.currentArchetypeLabel,
        topAction: result.recommendation.topAction,
        topActionLabel: result.recommendation.topActionLabel,
        confidence: result.recommendation.confidence,
        expectedUtility: result.recommendation.expectedUtility,
        rules: result.recommendation.rules,
        shortTermState: result.latestSnapshot.shortTerm,
        baselineState: result.latestSnapshot.baseline,
        lsmScore: result.latestSnapshot.linguistic.lsmScore,
        diagnosticSummary: result.recommendation.diagnosticSummary,
        shiftAlerts: result.recommendation.shiftAlerts,
      },
      { status: 200, headers: corsHeaders() }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid JSON request payload.' },
      { status: 400, headers: corsHeaders() }
    );
  }
}
