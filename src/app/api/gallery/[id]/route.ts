import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { uuidParamSchema } from '@/lib/validators/schemas';
import { removeGalleryItem } from '@/services/gallery.service';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireAdminSession();
    const { id } = await context.params;
    const parsedId = uuidParamSchema.parse(id);
    await removeGalleryItem(session.accessToken, parsedId);
    revalidatePath('/');
    revalidatePath('/galeri');
    return jsonOk({ id: parsedId }, 200, 'Foto berhasil dihapus dari galeri.');
  } catch (err) {
    return handleApiError(err);
  }
}
