import '@/lib/behavior-engine/engine-locales-all';
import { NextRequest, NextResponse } from 'next/server';
import { parseExportPayload } from '@/lib/api/import';
import { ApiError, checkApiKey, checkRateLimit, corsHeaders, errorResponse, parseEngineRequest, readJsonBody } from '@/lib/api/request';
import { analyzeGroup } from '@/lib/behavior-engine/group';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

/**
 * Group analysis: per-person moods, reply graph and coordination, balance, tension timeline.
 * Body: either { export, selfName?, context?, format? } or the /analyze messages payload
 * (messages need senderName to tell participants apart).
 */
export async function POST(req: NextRequest) {
  try {
    checkApiKey(req);
    checkRateLimit(req);
    const body = await readJsonBody(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'Request body must be a JSON object.');
    const b = body as Record<string, unknown>;
    const { events, context } = b.export !== undefined ? parseExportPayload(b) : parseEngineRequest(b, 'grp');
    return NextResponse.json(analyzeGroup(events, context), { headers: corsHeaders(req) });
  } catch (err) {
    return errorResponse(err, req);
  }
}
