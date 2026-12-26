import { handleApiError, jsonOk } from '@/lib/http';
import { requireAdminSession } from '@/lib/supabase/auth';
import { getGalleryList, uploadGalleryImages } from '@/services/gallery.service';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = searchParams.get('limit');
    const limit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
    const data = await getGalleryList(Number.isFinite(limit) ? limit : undefined);
    return jsonOk(data);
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

    const rawEntries = formData.getAll('files');
    const files = rawEntries.filter((entry): entry is File => entry instanceof File);

    const created = await uploadGalleryImages(
      session.accessToken,
      session.userId,
      files,
      caption
    );

    return jsonOk(created, 201, `${created.length} foto berhasil diunggah.`);
  } catch (err) {
    return handleApiError(err);
  }
}
