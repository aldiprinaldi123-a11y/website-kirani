import { describe, expect, it } from 'vitest';
import {
  boardMemberCreateSchema,
  eventCreateSchema,
  galleryCategorySchema,
  loginSchema,
  MAX_IMAGE_SIZE_BYTES,
  newsCreateSchema,
  slugify,
  validateImageFile,
} from '@/lib/validators/schemas';

describe('slugify', () => {
  it('converts title into clean lowercase kebab-case slug', () => {
    expect(slugify('Pembukaan Latihan Gabungan 2026!')).toBe(
      'pembukaan-latihan-gabungan-2026'
    );
  });

  it('normalizes extra spaces and punctuation', () => {
    expect(slugify('  R.A Kartini — Bakti Sosial  ')).toBe('ra-kartini-bakti-sosial');
  });
});

describe('loginSchema', () => {
  it('accepts valid email and password', () => {
    const result = loginSchema.safeParse({
      email: 'pembina@smkn1soreang.sch.id',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email and short password', () => {
    const result = loginSchema.safeParse({ email: 'bukan-email', password: '123' });
    expect(result.success).toBe(false);
  });
});

describe('newsCreateSchema', () => {
  it('accepts valid news payload', () => {
    const result = newsCreateSchema.safeParse({
      title: 'Apel Pembukaan Semester Genap',
      content: 'Kegiatan apel pagi dilaksanakan di lapangan utama sekolah.',
      image_url: 'https://example.com/foto.jpg',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty title, short content, and unsafe url scheme', () => {
    const result = newsCreateSchema.safeParse({
      title: 'Hi',
      content: 'Pendek',
      image_url: 'javascript:alert(1)',
    });
    expect(result.success).toBe(false);
  });
});

describe('eventCreateSchema', () => {
  it('accepts valid event date range', () => {
    const result = eventCreateSchema.safeParse({
      title: 'Latihan Rutin Mingguan',
      date_start: '2026-12-30T07:30:00.000Z',
      date_end: '2026-12-30T09:30:00.000Z',
      location: 'Lapangan Utama',
      description: 'Materi pionering dan PBB.',
    });
    expect(result.success).toBe(true);
  });

  it('rejects event where date_end is before date_start', () => {
    const result = eventCreateSchema.safeParse({
      title: 'Kegiatan Salah Tanggal',
      date_start: '2026-12-30T10:00:00.000Z',
      date_end: '2026-12-30T08:00:00.000Z',
      location: 'Sanggar',
    });
    expect(result.success).toBe(false);
  });
});

describe('boardMemberCreateSchema', () => {
  it('accepts valid Ki Hajar and R.A Kartini members', () => {
    expect(
      boardMemberCreateSchema.safeParse({
        name: 'Rizky Pratama',
        position: 'Pradana Putra',
        ambalan_type: 'Ki Hajar',
        sort_order: 1,
      }).success
    ).toBe(true);

    expect(
      boardMemberCreateSchema.safeParse({
        name: 'Siti Rahmawati',
        position: 'Pradana Putri',
        ambalan_type: 'R.A Kartini',
      }).success
    ).toBe(true);
  });

  it('rejects invalid ambalan_type', () => {
    const result = boardMemberCreateSchema.safeParse({
      name: 'Andi',
      position: 'Anggota',
      ambalan_type: 'Lainnya',
    });
    expect(result.success).toBe(false);
  });
});

describe('validateImageFile', () => {
  it('accepts valid JPG, PNG, and WebP images under 5 MB', () => {
    expect(
      validateImageFile({ name: 'a.jpg', type: 'image/jpeg', size: 1024 }).ok
    ).toBe(true);
    expect(
      validateImageFile({ name: 'b.png', type: 'image/png', size: 2048 }).ok
    ).toBe(true);
    expect(
      validateImageFile({ name: 'c.webp', type: 'image/webp', size: 4096 }).ok
    ).toBe(true);
  });

  it('rejects unsupported MIME types, empty files, and oversized files', () => {
    expect(
      validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'empty.png', type: 'image/png', size: 0 }).ok
    ).toBe(false);
    expect(
      validateImageFile({
        name: 'huge.jpg',
        type: 'image/jpeg',
        size: MAX_IMAGE_SIZE_BYTES + 1,
      }).ok
    ).toBe(false);
  });
});

describe('galleryCategorySchema', () => {
  it('accepts kegiatan, prestasi, and defaults undefined to kegiatan', () => {
    expect(galleryCategorySchema.parse('kegiatan')).toBe('kegiatan');
    expect(galleryCategorySchema.parse('prestasi')).toBe('prestasi');
    expect(galleryCategorySchema.parse(undefined)).toBe('kegiatan');
  });

  it('rejects unknown gallery categories', () => {
    expect(galleryCategorySchema.safeParse('lainnya').success).toBe(false);
  });
});
