import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { uuidParamSchema } from '@/lib/validators/schemas';
import {
  removeBoardMemberItem,
  updateBoardMemberItem,
} from '@/services/board-members.service';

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
    const updated = await updateBoardMemberItem(session.accessToken, parsedId, body);
    revalidatePath('/profil');
    return jsonOk(updated, 200, 'Data pengurus berhasil diperbarui.');
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    await removeBoardMemberItem(session.accessToken, parsedId);
    revalidatePath('/profil');
    return jsonOk({ id: parsedId }, 200, 'Data pengurus berhasil dihapus.');
  } catch (err) {
    return handleApiError(err);
  }
}
