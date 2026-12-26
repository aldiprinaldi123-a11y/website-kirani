import { NextResponse } from 'next/server';
import { pingDatabase } from '@/repositories/health.repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await pingDatabase();
  const timestamp = new Date().toISOString();

  if (result.ok) {
    return NextResponse.json(
      {
        status: 'ok',
        database: 'connected',
        method: result.method,
        latency_ms: result.latencyMs,
        timestamp,
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      status: 'error',
      database: 'disconnected',
      method: result.method,
      error: result.error ?? 'Database tidak dapat dijangkau.',
      timestamp,
    },
    { status: 503 }
  );
}
