import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { UnauthorizedError } from './supabase/auth';
import { SupabaseNotConfiguredError } from './supabase/config';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export function jsonOk<T>(data: T, status = 200, message?: string) {
  return NextResponse.json(
    message ? { data, message } : { data },
    { status }
  );
}

export function jsonError(
  error: string,
  status = 400,
  details?: Record<string, string[]>
) {
  return NextResponse.json(
    details ? { error, details } : { error },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fieldErrors[key]) {
        fieldErrors[key] = [];
      }
      fieldErrors[key].push(issue.message);
    }
    return jsonError('Data yang dikirim belum valid. Periksa kembali isian Anda.', 400, fieldErrors);
  }

  if (err instanceof UnauthorizedError) {
    return jsonError(err.message, 401);
  }

  if (err instanceof SupabaseNotConfiguredError) {
    return jsonError(err.message, 503);
  }

  if (err instanceof AppError) {
    return jsonError(err.message, err.statusCode);
  }

  console.error('[API Error]', err instanceof Error ? err.message : 'Unknown error');
  return jsonError('Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.', 500);
}
