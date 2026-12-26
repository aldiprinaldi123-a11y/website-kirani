import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { createNewsItem, getNewsList } from '@/services/news.service';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = searchParams.get('limit');
    const limit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
    const data = await getNewsList(Number.isFinite(limit) ? limit : undefined);
    return jsonOk(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    const body = await request.json();
    const created = await createNewsItem(session.accessToken, session.userId, body);
    return jsonOk(created, 201, 'Berita berhasil ditambahkan.');
  } catch (err) {
    return handleApiError(err);
  }
}
