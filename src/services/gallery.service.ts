import { AppError } from '@/lib/http';
import {
  galleryCaptionSchema,
  galleryCategorySchema,
  validateImageFile,
} from '@/lib/validators/schemas';
import * as galleryRepo from '@/repositories/gallery.repository';
import type { GalleryCategory, GalleryItem } from '@/types/database';

const MAX_FILES_PER_UPLOAD = 10;

export async function getGalleryList(
  limit?: number,
  category?: GalleryCategory
): Promise<GalleryItem[]> {
  return galleryRepo.listGallery(limit, category);
}

export async function uploadGalleryImages(
  accessToken: string,
  userId: string,
  files: File[],
  rawCaption?: string,
  rawCategory?: string
): Promise<GalleryItem[]> {
  if (files.length === 0) {
    throw new AppError('Pilih minimal satu file gambar untuk diunggah.', 400);
  }

  if (files.length > MAX_FILES_PER_UPLOAD) {
    throw new AppError(`Maksimal ${MAX_FILES_PER_UPLOAD} gambar dalam satu kali unggah.`, 400);
  }

  const caption = galleryCaptionSchema.parse(rawCaption ?? '');
  const category = galleryCategorySchema.parse(rawCategory || 'kegiatan');

  for (const file of files) {
    const check = validateImageFile(file);
    if (!check.ok) {
      throw new AppError(check.error ?? 'File gambar tidak valid.', 400);
    }
  }

  const createdItems: GalleryItem[] = [];

  for (const file of files) {
    const uploaded = await galleryRepo.uploadGalleryFile(accessToken, file);
    try {
      const item = await galleryRepo.createGalleryItem(accessToken, {
        image_url: uploaded.publicUrl,
        storage_path: uploaded.storagePath,
        caption,
        category,
        uploaded_by: userId,
      });
      createdItems.push(item);
    } catch (err) {
      await galleryRepo.deleteGalleryFile(accessToken, uploaded.storagePath).catch(() => {});
      throw err;
    }
  }

  return createdItems;
}

export async function removeGalleryItem(accessToken: string, id: string): Promise<void> {
  const existing = await galleryRepo.getGalleryById(id);
  if (!existing) {
    throw new AppError('Foto galeri tidak ditemukan.', 404);
  }

  const deleted = await galleryRepo.deleteGalleryItem(accessToken, id);
  if (!deleted) {
    throw new AppError('Foto galeri tidak ditemukan.', 404);
  }

  if (existing.storage_path) {
    await galleryRepo.deleteGalleryFile(accessToken, existing.storage_path).catch(() => {});
  }
}
