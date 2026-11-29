import '@/lib/behavior-engine/engine-locales-all';
import { NextRequest, NextResponse } from 'next/server';
import { parseExportPayload } from '@/lib/api/import';
import { ApiError, checkApiKey, checkRateLimit, corsHeaders, errorResponse, readJsonBody } from '@/lib/api/request';
import { ALL_IMPORTERS } from '@/lib/behavior-engine/importers';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

/** Lists supported formats. */
export async function GET(req: NextRequest) {
  return NextResponse.json(
    { formats: ALL_IMPORTERS.map((i) => ({ id: i.id, label: i.label, extensions: i.extensions })) },
    { headers: corsHeaders(req) }
  );
}

/** Detects the format of a chat export and returns normalised messages. */
export async function POST(req: NextRequest) {
  try {
    checkApiKey(req);
    checkRateLimit(req);
    const body = await readJsonBody(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'Request body must be a JSON object.');
    const r = parseExportPayload(body as Record<string, unknown>);
    return NextResponse.json(
      { format: r.formatId, participants: r.participants, warnings: r.warnings, messages: r.events },
      { headers: corsHeaders(req) }
    );
  } catch (err) {
    return errorResponse(err, req);
  }
}
