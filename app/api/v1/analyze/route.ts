import '@/lib/behavior-engine/engine-locales-all';
import { NextRequest, NextResponse } from 'next/server';
import { runBehaviorEngine } from '@/lib/behavior-engine/engine';
import {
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
    const { events, context, config } = parseEngineRequest(body, 'api');
    const result = runBehaviorEngine(events, context, config);

    // Snapshots are the bulk of the payload; callers can opt out with ?snapshots=false.
    const includeSnapshots = req.nextUrl.searchParams.get('snapshots') !== 'false';
    const payload = includeSnapshots ? result : { ...result, snapshots: [] };
    return NextResponse.json(payload, { status: 200, headers: corsHeaders(req) });
  } catch (err) {
    return errorResponse(err, req);
  }
}
