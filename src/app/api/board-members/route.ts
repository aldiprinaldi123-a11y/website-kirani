import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { ambalanTypeSchema } from '@/lib/validators/schemas';
import {
  createBoardMemberItem,
  getBoardMembersList,
} from '@/services/board-members.service';

export const dynamic = 'force-dynamic';

const PUBLIC_CACHE_HEADER = 'public, s-maxage=60, stale-while-revalidate=300';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ambalanParam = searchParams.get('ambalan');
    const ambalanType = ambalanParam ? ambalanTypeSchema.parse(ambalanParam) : undefined;
    const data = await getBoardMembersList(ambalanType);
    const response = jsonOk(data);
    response.headers.set('Cache-Control', PUBLIC_CACHE_HEADER);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    const body = await request.json();
    const created = await createBoardMemberItem(session.accessToken, body);
    revalidatePath('/profil');
    return jsonOk(created, 201, 'Data pengurus berhasil ditambahkan.');
  } catch (err) {
    return handleApiError(err);
  }
}
