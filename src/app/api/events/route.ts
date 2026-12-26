import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { clampLimit } from '@/lib/security/rate-limit';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createEventItem, getEventsList } from '@/services/events.service';

export const dynamic = 'force-dynamic';

const PUBLIC_CACHE_HEADER = 'public, s-maxage=60, stale-while-revalidate=300';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = clampLimit(searchParams.get('limit'), 100);
    const data = await getEventsList(limit);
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
    const created = await createEventItem(session.accessToken, body);
    revalidatePath('/');
    revalidatePath('/jadwal');
    return jsonOk(created, 201, 'Jadwal kegiatan berhasil ditambahkan.');
  } catch (err) {
    return handleApiError(err);
  }
}
