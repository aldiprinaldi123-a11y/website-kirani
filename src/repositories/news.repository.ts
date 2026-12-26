import type { NewsItem } from '@/types/database';
import {
  createAuthenticatedSupabaseClient,
  createPublicSupabaseClient,
} from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface CreateNewsRecord {
  title: string;
  slug: string;
  content: string;
  image_url: string | null;
  published_at: string;
  author_id: string | null;
}

export interface UpdateNewsRecord {
  title?: string;
  slug?: string;
  content?: string;
  image_url?: string | null;
  published_at?: string;
  updated_at?: string;
}

export async function listNews(limit?: number): Promise<NewsItem[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  let query = client
    .from('news')
    .select('id, title, slug, content, image_url, published_at, author_id, created_at, updated_at')
    .order('published_at', { ascending: false });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal memuat daftar berita.');
  return (data ?? []) as NewsItem[];
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('news')
    .select('id, title, slug, content, image_url, published_at, author_id, created_at, updated_at')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error('Gagal memuat detail berita.');
  return (data as NewsItem) ?? null;
}

export async function getNewsById(id: string): Promise<NewsItem | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('news')
    .select('id, title, slug, content, image_url, published_at, author_id, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error('Gagal memuat data berita.');
  return (data as NewsItem) ?? null;
}

export async function createNews(
  accessToken: string,
  payload: CreateNewsRecord
): Promise<NewsItem> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('news')
    .insert(payload)
    .select('id, title, slug, content, image_url, published_at, author_id, created_at, updated_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('DUPLICATE_SLUG');
    }
    throw new Error('Gagal menyimpan berita baru.');
  }

  return data as NewsItem;
}

export async function updateNews(
  accessToken: string,
  id: string,
  payload: UpdateNewsRecord
): Promise<NewsItem | null> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('news')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, title, slug, content, image_url, published_at, author_id, created_at, updated_at')
    .maybeSingle();

  if (error) {
    if (error.code === '23505') {
      throw new Error('DUPLICATE_SLUG');
    }
    throw new Error('Gagal memperbarui berita.');
  }

  return (data as NewsItem) ?? null;
}

export async function deleteNews(accessToken: string, id: string): Promise<boolean> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { error, count } = await client
    .from('news')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) throw new Error('Gagal menghapus berita.');
  return (count ?? 0) > 0;
}
