import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL harus diawali dengan http:// atau https://.' }
  );

export function normalizeOptionalUrl(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `berita-${Date.now()}`;
}

export const uuidParamSchema = z.string().uuid('ID tidak valid.');

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email wajib diisi.')
    .email('Format email tidak valid.'),
  password: z
    .string()
    .min(6, 'Password minimal 6 karakter.'),
});

export const newsCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Judul berita minimal 3 karakter.')
    .max(200, 'Judul berita maksimal 200 karakter.'),
  slug: z
    .string()
    .trim()
    .max(220, 'Slug maksimal 220 karakter.')
    .optional()
    .or(z.literal('')),
  content: z
    .string()
    .trim()
    .min(10, 'Isi berita minimal 10 karakter.')
    .max(20000, 'Isi berita terlalu panjang.'),
  image_url: safeUrlSchema.optional().or(z.literal('')).nullable(),
  published_at: z.string().trim().optional().or(z.literal('')),
});

export const newsUpdateSchema = newsCreateSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Tidak ada data yang diperbarui.' }
);

const eventBaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Nama kegiatan minimal 3 karakter.')
    .max(200, 'Nama kegiatan maksimal 200 karakter.'),
  date_start: z
    .string()
    .trim()
    .min(1, 'Waktu mulai wajib diisi.')
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Format waktu mulai tidak valid.',
    }),
  date_end: z
    .string()
    .trim()
    .min(1, 'Waktu selesai wajib diisi.')
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Format waktu selesai tidak valid.',
    }),
  location: z
    .string()
    .trim()
    .min(2, 'Lokasi wajib diisi.')
    .max(200, 'Lokasi maksimal 200 karakter.'),
  description: z
    .string()
    .trim()
    .max(5000, 'Deskripsi maksimal 5000 karakter.')
    .optional()
    .default(''),
});

export const eventCreateSchema = eventBaseSchema.refine(
  (data) => Date.parse(data.date_end) >= Date.parse(data.date_start),
  {
    message: 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
    path: ['date_end'],
  }
);

export const eventUpdateSchema = eventBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Tidak ada data yang diperbarui.',
  })
  .refine(
    (data) => {
      if (data.date_start && data.date_end) {
        return Date.parse(data.date_end) >= Date.parse(data.date_start);
      }
      return true;
    },
    {
      message: 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
      path: ['date_end'],
    }
  );

export const ambalanTypeSchema = z.enum(['Ki Hajar', 'R.A Kartini'], {
  errorMap: () => ({ message: 'Pilih Ambalan Ki Hajar atau R.A Kartini.' }),
});

export const boardMemberCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama pengurus minimal 2 karakter.')
    .max(120, 'Nama pengurus maksimal 120 karakter.'),
  position: z
    .string()
    .trim()
    .min(2, 'Jabatan wajib diisi.')
    .max(120, 'Jabatan maksimal 120 karakter.'),
  ambalan_type: ambalanTypeSchema,
  photo_url: safeUrlSchema.optional().or(z.literal('')).nullable(),
  sort_order: z.coerce
    .number()
    .int('Urutan harus berupa bilangan bulat.')
    .min(0, 'Urutan minimal 0.')
    .max(999, 'Urutan maksimal 999.')
    .optional()
    .default(0),
});

export const boardMemberUpdateSchema = boardMemberCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Tidak ada data yang diperbarui.',
  });

export const galleryCategorySchema = z
  .enum(['kegiatan', 'prestasi'], {
    errorMap: () => ({ message: 'Pilih kategori Kegiatan atau Prestasi.' }),
  })
  .default('kegiatan');

export const galleryCaptionSchema = z
  .string()
  .trim()
  .max(300, 'Keterangan foto maksimal 300 karakter.')
  .optional()
  .default('');

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  ok: boolean;
  error?: string;
}

export function validateImageFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      ok: false,
      error: `Format file "${file.name}" tidak didukung. Gunakan JPG, PNG, atau WebP.`,
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: `File "${file.name}" kosong.`,
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      error: `Ukuran file "${file.name}" melebihi batas maksimal 5 MB.`,
    };
  }

  return { ok: true };
}

export function validateImageMagicBytes(
  buffer: Uint8Array,
  mimeType: string
): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    const riff =
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46;
    const webp =
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50;
    return riff && webp;
  }

  return false;
}
