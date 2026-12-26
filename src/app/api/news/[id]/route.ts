import { revalidatePath } from 'next/cache';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { uuidParamSchema } from '@/lib/validators/schemas';
import { getNewsById } from '@/repositories/news.repository';
import { removeNewsItem, updateNewsItem } from '@/services/news.service';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    const item = await getNewsById(parsedId);
    if (!item) return jsonError('Berita tidak ditemukan.', 404);
    const response = jsonOk(item);
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    const body = await request.json();
    const updated = await updateNewsItem(session.accessToken, parsedId, body);
    revalidatePath('/');
    revalidatePath('/berita');
    revalidatePath('/berita/[slug]', 'page');
    return jsonOk(updated, 200, 'Berita berhasil diperbarui.');
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    await removeNewsItem(session.accessToken, parsedId);
    revalidatePath('/');
    revalidatePath('/berita');
    revalidatePath('/berita/[slug]', 'page');
    return jsonOk({ id: parsedId }, 200, 'Berita berhasil dihapus.');
  } catch (err) {
    return handleApiError(err);
  }
}
