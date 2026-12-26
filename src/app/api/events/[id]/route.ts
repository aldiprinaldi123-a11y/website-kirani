import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { uuidParamSchema } from '@/lib/validators/schemas';
import { removeEventItem, updateEventItem } from '@/services/events.service';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    const body = await request.json();
    const updated = await updateEventItem(session.accessToken, parsedId, body);
    revalidatePath('/');
    revalidatePath('/jadwal');
    return jsonOk(updated, 200, 'Jadwal kegiatan berhasil diperbarui.');
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    await removeEventItem(session.accessToken, parsedId);
    revalidatePath('/');
    revalidatePath('/jadwal');
    return jsonOk({ id: parsedId }, 200, 'Jadwal kegiatan berhasil dihapus.');
  } catch (err) {
    return handleApiError(err);
  }
}
