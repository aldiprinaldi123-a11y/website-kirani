import type { AmbalanType, BoardMember } from '@/types/database';
import {
  createAuthenticatedSupabaseClient,
  createPublicSupabaseClient,
} from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface CreateBoardMemberRecord {
  name: string;
  position: string;
  ambalan_type: AmbalanType;
  photo_url: string | null;
  sort_order: number;
}

export interface UpdateBoardMemberRecord {
  name?: string;
  position?: string;
  ambalan_type?: AmbalanType;
  photo_url?: string | null;
  sort_order?: number;
}

export async function listBoardMembers(ambalanType?: AmbalanType): Promise<BoardMember[]> {
  if (!isSupabaseConfigured()) return [];

  const client = createPublicSupabaseClient();
  let query = client
    .from('board_members')
    .select('id, name, position, ambalan_type, photo_url, sort_order, created_at, updated_at')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (ambalanType) {
    query = query.eq('ambalan_type', ambalanType);
  }

  const { data, error } = await query;
  if (error) throw new Error('Gagal memuat data struktur pengurus.');
  return (data ?? []) as BoardMember[];
}

export async function getBoardMemberById(id: string): Promise<BoardMember | null> {
  if (!isSupabaseConfigured()) return null;

  const client = createPublicSupabaseClient();
  const { data, error } = await client
    .from('board_members')
    .select('id, name, position, ambalan_type, photo_url, sort_order, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error('Gagal memuat data pengurus.');
  return (data as BoardMember) ?? null;
}

export async function createBoardMember(
  accessToken: string,
  payload: CreateBoardMemberRecord
): Promise<BoardMember> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('board_members')
    .insert(payload)
    .select('id, name, position, ambalan_type, photo_url, sort_order, created_at, updated_at')
    .single();

  if (error) throw new Error('Gagal menyimpan data pengurus baru.');
  return data as BoardMember;
}

export async function updateBoardMember(
  accessToken: string,
  id: string,
  payload: UpdateBoardMemberRecord
): Promise<BoardMember | null> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { data, error } = await client
    .from('board_members')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id, name, position, ambalan_type, photo_url, sort_order, created_at, updated_at')
    .maybeSingle();

  if (error) throw new Error('Gagal memperbarui data pengurus.');
  return (data as BoardMember) ?? null;
}

export async function deleteBoardMember(accessToken: string, id: string): Promise<boolean> {
  const client = createAuthenticatedSupabaseClient(accessToken);
  const { error, count } = await client
    .from('board_members')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) throw new Error('Gagal menghapus data pengurus.');
  return (count ?? 0) > 0;
}
