import { NextResponse } from 'next/server';
import { clearAuthCookies } from '@/lib/supabase/auth';

export async function POST() {
  const response = NextResponse.json(
    { data: { loggedOut: true }, message: 'Berhasil keluar dari sesi admin.' },
    { status: 200 }
  );
  clearAuthCookies(response);
  return response;
}
