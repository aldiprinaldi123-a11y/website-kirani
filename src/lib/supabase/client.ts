import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig, SupabaseNotConfiguredError } from './config';

export function createPublicSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new SupabaseNotConfiguredError();
  }

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createAuthenticatedSupabaseClient(accessToken: string) {
  const config = getSupabaseConfig();
  if (!config) {
    throw new SupabaseNotConfiguredError();
  }

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
