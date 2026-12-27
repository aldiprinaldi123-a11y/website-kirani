import crypto from 'crypto';
import type { GalleryCategory, GalleryItem } from '@/types/database';
import { AppError } from '@/lib/http';
import {
  createAuthenticatedSupabaseClient,
  createPublicSupabaseClient,
} from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { validateImageMagicBytes } from '@/lib/validators/schemas';

export const GALLERY_BUCKET = 'gallery';

export interface CreateGalleryRecord {
  image_url: string;
  storage_path: string;
  caption: string;
  category: GalleryCategory;
  uploaded_by: string | null;
}

function normalizeGalleryItem(row: Record<string, unknown>): GalleryItem {
  return {
    id: String(row.id ?? ''),
    image_url: String(row.image_url ?? ''),
    storage_path: row.storage_path ? String(row.storage_path) : null,
    caption: String(row.caption ?? ''),
    category: row.category === 'prestasi' ? 'prestasi' : 'kegiatan',
    uploaded_by: row.uploaded_by ? String(row.uploaded_by) : null,
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function isMissingCategoryColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    (error.message?.toLowerCase().includes('category') ?? false)
  );
}

export async function listGallery(
  limit?: number,
  category?: GalleryCategory
): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  let query = client
    .from('gallery')
    .select('id, image_url, storage_path, caption, category, uploaded_by, created_at')
    .order('created_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }
  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) {
    if (isMissingCategoryColumn(error)) {
      let fallback = client
        .from('gallery')
        .select('id, image_url, storage_path, caption, uploaded_by, created_at')
        .order('created_at', { ascending: false });
      if (limit && limit > 0) {
        fallback = fallback.limit(limit);
      }
      const res = await fallback;
      if (res.error) throw new Error('Gagal memuat galeri foto.');
      const items = (res.data ?? []).map((row) =>
        normalizeGalleryItem(row as Record<string, unknown>)
      );
      return category ? items.filter((i) => i.category === category) : items;
    }
    throw new Error('Gagal memuat galeri foto.');
  }

  return (data ?? []).map((row) =>
    normalizeGalleryItem(row as Record<string, unknown>)
  );
}

export async function getGalleryById(id: string): Promise<GalleryItem | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('gallery')
    .select('id, image_url, storage_path, caption, category, uploaded_by, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    if (isMissingCategoryColumn(error)) {
      const fallback = await client
        .from('gallery')
        .select('id, image_url, storage_path, caption, uploaded_by, created_at')
        .eq('id', id)
        .maybeSingle();
      if (fallback.error) throw new Error('Gagal memuat data foto.');
      return fallback.data
        ? normalizeGalleryItem(fallback.data as Record<string, unknown>)
        : null;
    }
    throw new Error('Gagal memuat data foto.');
  }

  return data ? normalizeGalleryItem(data as Record<string, unknown>) : null;
}

function getSafeExtension(fileName: string, mimeType: string): string {
  const mimeMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  if (mimeMap[mimeType]) return mimeMap[mimeType];

  const parts = fileName.split('.');
  const ext = parts.length > 1 ? parts.pop()?.toLowerCase() : '';
  return ext && /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg';
}

export async function uploadGalleryFile(
  accessToken: string,
  file: File
): Promise<{ storagePath: string; publicUrl: string }> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const ext = getSafeExtension(file.name, file.type);
  const filePath = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (!validateImageMagicBytes(buffer, file.type)) {
    throw new AppError(
      'Isi file tidak sesuai dengan format gambar JPG, PNG, atau WebP.',
      400
    );
  }

  const { error } = await client.storage
    .from(GALLERY_BUCKET)
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah file "${file.name}" ke Supabase Storage.`);
  }

  const { data: urlData } = client.storage.from(GALLERY_BUCKET).getPublicUrl(filePath);
  return {
    storagePath: filePath,
    publicUrl: urlData.publicUrl,
  };
}

export async function createGalleryItem(
  accessToken: string,
  payload: CreateGalleryRecord
): Promise<GalleryItem> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('gallery')
    .insert(payload)
    .select('id, image_url, storage_path, caption, category, uploaded_by, created_at')
    .single();

  if (error) {
    if (isMissingCategoryColumn(error)) {
      throw new AppError(
        'Kolom category belum ditambahkan di Supabase. Jalankan ALTER TABLE dari supabase/schema.sql.',
        503
      );
    }
    throw new Error('Gagal menyimpan metadata foto ke database.');
  }

  return normalizeGalleryItem(data as Record<string, unknown>);
}

export async function deleteGalleryFile(
  accessToken: string,
  storagePath: string
): Promise<void> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  await client.storage.from(GALLERY_BUCKET).remove([storagePath]);
}

export async function deleteGalleryItem(
  accessToken: string,
  id: string
): Promise<boolean> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { error, count } = await client
    .from('gallery')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) throw new Error('Gagal menghapus foto dari galeri.');
  return (count ?? 0) > 0;
}
