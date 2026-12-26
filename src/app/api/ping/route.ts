import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { getAdminSession } from '@/lib/supabase/auth';
import { pingDatabase } from '@/repositories/health.repository';

export const dynamic = 'force-dynamic';

const PING_RATE_LIMIT = {
  limit: 20,
  windowMs: 60 * 1000, // 1 menit
};

function safeSecretEqual(input: string | null | undefined, expected: string): boolean {
  if (!input) return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

async function isPingAuthorized(request?: Request): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const pingSecret = process.env.PING_SECRET?.trim();

  // Jika tidak ada secret dikonfigurasi, tetap izinkan akses (terlindungi rate limit)
  if (!cronSecret && !pingSecret) {
    return true;
  }

  if (request) {
    const authHeader = request.headers.get('authorization');
    const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (cronSecret && safeSecretEqual(bearer, cronSecret)) {
      return true;
    }
    if (pingSecret && safeSecretEqual(bearer, pingSecret)) {
      return true;
    }

    const headerSecret = request.headers.get('x-ping-secret')?.trim();
    if (pingSecret && safeSecretEqual(headerSecret, pingSecret)) {
      return true;
    }

    try {
      const token = new URL(request.url).searchParams.get('token');
      if (pingSecret && safeSecretEqual(token, pingSecret)) {
        return true;
      }
    } catch {
      // Abaikan URL parse error pada pemanggilan langsung
    }
  }

  // Izinkan admin yang sedang login memakai tombol "Tes Koneksi" di Dashboard
  const session = await getAdminSession().catch(() => null);
  return session !== null;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limitResult = checkRateLimit(`ping:${ip}`, PING_RATE_LIMIT);
  if (!limitResult.allowed) {
    return NextResponse.json(
      {
        status: 'error',
        error: 'Terlalu banyak permintaan ping. Coba lagi sebentar.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(limitResult.retryAfterSec),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  if (!(await isPingAuthorized(request))) {
    return NextResponse.json(
      {
        status: 'error',
        error: 'Akses endpoint ping memerlukan token yang valid.',
      },
      {
        status: 401,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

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
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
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
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
