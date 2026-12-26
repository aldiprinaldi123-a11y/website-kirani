import type { EventItem } from '@/types/database';
import {
  createAuthenticatedSupabaseClient,
  createPublicSupabaseClient,
} from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface CreateEventRecord {
  title: string;
  date_start: string;
  date_end: string;
  location: string;
  description: string;
}

export interface UpdateEventRecord {
  title?: string;
  date_start?: string;
  date_end?: string;
  location?: string;
  description?: string;
}

export async function listEvents(limit?: number): Promise<EventItem[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  let query = client
    .from('events')
    .select('id, title, date_start, date_end, location, description, created_at, updated_at')
    .order('date_start', { ascending: true });

  if (limit && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal memuat daftar jadwal kegiatan.');
  return (data ?? []) as EventItem[];
}

export async function listUpcomingEvents(limit = 3): Promise<EventItem[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('events')
    .select('id, title, date_start, date_end, location, description, created_at, updated_at')
    .gte('date_end', new Date().toISOString())
    .order('date_start', { ascending: true })
    .limit(limit);

  if (error) throw new Error('Gagal memuat jadwal mendatang.');
  return (data ?? []) as EventItem[];
}

export async function getEventById(id: string): Promise<EventItem | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('events')
    .select('id, title, date_start, date_end, location, description, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error('Gagal memuat detail jadwal.');
  return (data as EventItem) ?? null;
}

export async function createEvent(
  accessToken: string,
  payload: CreateEventRecord
): Promise<EventItem> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('events')
    .insert(payload)
    .select('id, title, date_start, date_end, location, description, created_at, updated_at')
    .single();

  if (error) throw new Error('Gagal menyimpan jadwal baru.');
  return data as EventItem;
}

export async function updateEvent(
  accessToken: string,
  id: string,
  payload: UpdateEventRecord
): Promise<EventItem | null> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('events')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, title, date_start, date_end, location, description, created_at, updated_at')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui jadwal.');
  return (data as EventItem) ?? null;
}

export async function deleteEvent(accessToken: string, id: string): Promise<boolean> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { error, count } = await client
    .from('events')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) throw new Error('Gagal menghapus jadwal.');
  return (count ?? 0) > 0;
}
