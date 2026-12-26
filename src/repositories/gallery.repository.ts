import crypto from 'crypto';
import type { GalleryItem } from '@/types/database';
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
  uploaded_by: string | null;
}

export async function listGallery(limit?: number): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  let query = client
    .from('gallery')
    .select('id, image_url, storage_path, caption, uploaded_by, created_at')
    .order('created_at', { ascending: false });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal memuat galeri foto.');
  return (data ?? []) as GalleryItem[];
}

export async function getGalleryById(id: string): Promise<GalleryItem | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('gallery')
    .select('id, image_url, storage_path, caption, uploaded_by, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error('Gagal memuat data foto.');
  return (data as GalleryItem) ?? null;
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
    .select('id, image_url, storage_path, caption, uploaded_by, created_at')
    .single();

  if (error) throw new Error('Gagal menyimpan metadata foto ke database.');
  return data as GalleryItem;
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
