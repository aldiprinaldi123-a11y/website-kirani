import { describe, expect, it } from 'vitest';
import { checkRateLimit, clampLimit } from '@/lib/security/rate-limit';
import { validateImageMagicBytes } from '@/lib/validators/schemas';

describe('security helpers', () => {
  it('enforces rate limit and reports retryAfterSec', () => {
    const key = `test-ip-${Date.now()}`;
    const opts = { limit: 2, windowMs: 60_000 };

    const r1 = checkRateLimit(key, opts);
    const r2 = checkRateLimit(key, opts);
    const r3 = checkRateLimit(key, opts);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.retryAfterSec).toBeGreaterThan(0);
  });

  it('clamps query limit to safe bounds', () => {
    expect(clampLimit(null, 100)).toBeUndefined();
    expect(clampLimit('0', 100)).toBeUndefined();
    expect(clampLimit('-5', 100)).toBeUndefined();
    expect(clampLimit('abc', 100)).toBeUndefined();
    expect(clampLimit('15', 100)).toBe(15);
    expect(clampLimit('999999', 100)).toBe(100);
  });

  it('validates real image magic bytes and rejects spoofed files', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
    ]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
    ]);
    const fakeScript = new TextEncoder().encode('<script>alert(1)</script>');

    expect(validateImageMagicBytes(jpeg, 'image/jpeg')).toBe(true);
    expect(validateImageMagicBytes(png, 'image/png')).toBe(true);
    expect(validateImageMagicBytes(webp, 'image/webp')).toBe(true);
    expect(validateImageMagicBytes(fakeScript, 'image/jpeg')).toBe(false);
    expect(validateImageMagicBytes(png, 'image/jpeg')).toBe(false);
  });
});
