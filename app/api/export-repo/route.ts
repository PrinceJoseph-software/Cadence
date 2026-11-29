import { NextResponse } from 'next/server';
import { PYTHON_REPO_FILES } from '@/lib/python-repo';
import { buildZipArchive } from '@/lib/zip';

export async function GET() {
  const entries = PYTHON_REPO_FILES.map((file) => ({
    path: `behavior-engine/${file.path}`,
    content: file.content,
  }));

  const zipBytes = buildZipArchive(entries);
  const buffer = Buffer.from(zipBytes);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="behavior-engine.zip"',
      'Cache-Control': 'no-store',
    },
  });
}
