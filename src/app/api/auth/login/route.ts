import { NextResponse } from 'next/server';
import { handleApiError, jsonError } from '@/lib/http';
import { setAuthCookies } from '@/lib/supabase/auth';
import { createPublicSupabaseClient } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validators/schemas';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const client = createPublicSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });

    if (error || !data.session || !data.user) {
      return jsonError('Email atau password tidak sesuai.', 401);
    }

    const response = NextResponse.json(
      {
        data: {
          userId: data.user.id,
          email: data.user.email,
        },
        message: 'Login berhasil.',
      },
      { status: 200 }
    );

    setAuthCookies(response, data.session.access_token, data.session.refresh_token);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
