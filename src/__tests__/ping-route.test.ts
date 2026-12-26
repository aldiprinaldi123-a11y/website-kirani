import { describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/ping/route';
import * as healthRepo from '@/repositories/health.repository';

vi.mock('@/repositories/health.repository', () => ({
  pingDatabase: vi.fn(),
}));

describe('GET /api/ping', () => {
  it('returns 200 when Supabase ping succeeds', async () => {
    vi.mocked(healthRepo.pingDatabase).mockResolvedValue({
      ok: true,
      latencyMs: 18,
      method: 'rpc_ping',
    });

    const response = await GET(new Request('http://localhost:3000/api/ping'));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.status).toBe('ok');
    expect(json.database).toBe('connected');
    expect(json.method).toBe('rpc_ping');
    expect(json.latency_ms).toBe(18);
  });

  it('returns 503 when Supabase ping fails', async () => {
    vi.mocked(healthRepo.pingDatabase).mockResolvedValue({
      ok: false,
      latencyMs: 0,
      method: 'none',
      error: 'Konfigurasi Supabase belum diatur pada environment variable.',
    });

    const response = await GET(new Request('http://localhost:3000/api/ping'));
    const json = await response.json();

    expect(response.status).toBe(503);
    expect(json.status).toBe('error');
    expect(json.database).toBe('disconnected');
  });
});
