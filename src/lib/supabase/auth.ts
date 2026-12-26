import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import type { AdminRole, AuthSession } from '@/types/database';
import { createAuthenticatedSupabaseClient, createPublicSupabaseClient } from './client';
import { isSupabaseConfigured } from './config';

export const ACCESS_TOKEN_COOKIE = 'sb_access_token';
export const REFRESH_TOKEN_COOKIE = 'sb_refresh_token';

const ACCESS_MAX_AGE = 60 * 60; // 1 hour
const REFRESH_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export class UnauthorizedError extends Error {
  constructor(message = 'Sesi admin tidak valid atau sudah berakhir. Silakan login kembali.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  };
}

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
): void {
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, getCookieOptions(ACCESS_MAX_AGE));
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, getCookieOptions(REFRESH_MAX_AGE));
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(ACCESS_TOKEN_COOKIE, '', getCookieOptions(0));
  response.cookies.set(REFRESH_TOKEN_COOKIE, '', getCookieOptions(0));
}

async function resolveProfile(
  accessToken: string,
  userId: string,
  fallbackName: string,
  fallbackRole: string | undefined
): Promise<{ fullName: string; role: AdminRole }> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data } = await client
    .from('profiles')
    .select('full_name, role')
    .eq('id', userId)
    .maybeSingle();

  const role: AdminRole =
    data?.role === 'pembina' || fallbackRole === 'pembina' ? 'pembina' : 'pengurus';

  return {
    fullName: data?.full_name || fallbackName,
    role,
  };
}

export async function getAdminSession(): Promise<AuthSession | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return null;
  }

  const publicClient = createPublicSupabaseClient();

  if (accessToken) {
    const { data, error } = await publicClient.auth.getUser(accessToken);
    if (!error && data.user) {
      const email = data.user.email ?? '';
      const metaName =
        typeof data.user.user_metadata?.full_name === 'string'
          ? data.user.user_metadata.full_name
          : email.split('@')[0] || 'Admin';
      const metaRole =
        typeof data.user.user_metadata?.role === 'string'
          ? data.user.user_metadata.role
          : undefined;

      const profile = await resolveProfile(accessToken, data.user.id, metaName, metaRole);
      return {
        userId: data.user.id,
        email,
        accessToken,
        fullName: profile.fullName,
        role: profile.role,
      };
    }
  }

  if (refreshToken) {
    const { data, error } = await publicClient.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!error && data.session && data.user) {
      const email = data.user.email ?? '';
      const metaName =
        typeof data.user.user_metadata?.full_name === 'string'
          ? data.user.user_metadata.full_name
          : email.split('@')[0] || 'Admin';
      const metaRole =
        typeof data.user.user_metadata?.role === 'string'
          ? data.user.user_metadata.role
          : undefined;

      const profile = await resolveProfile(
        data.session.access_token,
        data.user.id,
        metaName,
        metaRole
      );
      return {
        userId: data.user.id,
        email,
        accessToken: data.session.access_token,
        fullName: profile.fullName,
        role: profile.role,
      };
    }
  }

  return null;
}

export async function requireAdminSession(): Promise<AuthSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new UnauthorizedError();
  }
  return session;
}
