import { revalidatePath } from 'next/cache';
import { handleApiError, jsonOk } from '@/lib/http';
import { clampLimit } from '@/lib/security/rate-limit';
import { requireAdminSession } from '@/lib/supabase/auth';
import { galleryCategorySchema } from '@/lib/validators/schemas';
import { getGalleryList, uploadGalleryImages } from '@/services/gallery.service';

export const dynamic = 'force-dynamic';

const PUBLIC_CACHE_HEADER = 'public, s-maxage=60, stale-while-revalidate=300';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = clampLimit(searchParams.get('limit'), 100);
    const rawCategory = searchParams.get('category');
    const category = rawCategory ? galleryCategorySchema.parse(rawCategory) : undefined;
    const data = await getGalleryList(limit, category);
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
    const formData = await request.formData();
    const captionEntry = formData.get('caption');
    const caption = typeof captionEntry === 'string' ? captionEntry : '';
    const categoryEntry = formData.get('category');
    const category = typeof categoryEntry === 'string' ? categoryEntry : 'kegiatan';

    const rawEntries = formData.getAll('files');
    const files = rawEntries.filter((entry): entry is File => entry instanceof File);

    const created = await uploadGalleryImages(
      session.accessToken,
      session.userId,
      files,
      caption,
      category
    );

    revalidatePath('/');
    revalidatePath('/galeri');
    return jsonOk(created, 201, `${created.length} foto berhasil diunggah.`);
  } catch (err) {
    return handleApiError(err);
  }
}
