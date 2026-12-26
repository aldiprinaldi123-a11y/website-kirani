import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createEventItem, getEventsList } from '@/services/events.service';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = searchParams.get('limit');
    const limit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
    const data = await getEventsList(Number.isFinite(limit) ? limit : undefined);
    return jsonOk(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    const body = await request.json();
    const created = await createEventItem(session.accessToken, body);
    return jsonOk(created, 201, 'Jadwal kegiatan berhasil ditambahkan.');
  } catch (err) {
    return handleApiError(err);
  }
}
