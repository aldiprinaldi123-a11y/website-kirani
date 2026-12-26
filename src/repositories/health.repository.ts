import { createPublicSupabaseClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface PingResult {
  ok: boolean;
  latencyMs: number;
  method: 'rpc_ping' | 'table_fallback' | 'none';
  error?: string;
}

export async function pingDatabase(): Promise<PingResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      latencyMs: 0,
      method: 'none',
      error: 'Konfigurasi Supabase belum diatur pada environment variable.',
    };
  }

  const startedAt = Date.now();
  const client = createPublicSupabaseClient();

  try {
    const rpcResult = await client.rpc('ping');
    if (!rpcResult.error && rpcResult.data === 1) {
      return {
        ok: true,
        latencyMs: Date.now() - startedAt,
        method: 'rpc_ping',
      };
    }

    // Fallback ringan bila fungsi SQL public.ping() belum dijalankan
    const fallbackResult = await client
      .from('profiles')
      .select('id', { head: true })
      .limit(1);

    if (!fallbackResult.error) {
      return {
        ok: true,
        latencyMs: Date.now() - startedAt,
        method: 'table_fallback',
      };
    }

    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      method: 'table_fallback',
      error: 'Koneksi ke database Supabase gagal.',
    };
  } catch {
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      method: 'none',
      error: 'Tidak dapat menghubungi server Supabase.',
    };
  }
}
