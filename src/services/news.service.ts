import { AppError } from '@/lib/http';
import {
  newsCreateSchema,
  newsUpdateSchema,
  normalizeOptionalUrl,
  slugify,
} from '@/lib/validators/schemas';
import * as newsRepo from '@/repositories/news.repository';
import type { NewsItem } from '@/types/database';

export async function getNewsList(limit?: number): Promise<NewsItem[]> {
  return newsRepo.listNews(limit);
}

export async function getNewsDetailBySlug(slug: string): Promise<NewsItem | null> {
  return newsRepo.getNewsBySlug(slug);
}

export async function createNewsItem(
  accessToken: string,
  authorId: string,
  rawInput: unknown
): Promise<NewsItem> {
  const parsed = newsCreateSchema.parse(rawInput);
  const baseSlug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.title);
  const publishedAt = parsed.published_at
    ? new Date(parsed.published_at).toISOString()
    : new Date().toISOString();

  if (Number.isNaN(Date.parse(publishedAt))) {
    throw new AppError('Tanggal publikasi tidak valid.', 400);
  }

  try {
    return await newsRepo.createNews(accessToken, {
      title: parsed.title,
      slug: baseSlug,
      content: parsed.content,
      image_url: normalizeOptionalUrl(parsed.image_url),
      published_at: publishedAt,
      author_id: authorId,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'DUPLICATE_SLUG') {
      const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
      return newsRepo.createNews(accessToken, {
        title: parsed.title,
        slug: uniqueSlug,
        content: parsed.content,
        image_url: normalizeOptionalUrl(parsed.image_url),
        published_at: publishedAt,
        author_id: authorId,
      });
    }
    throw err;
  }
}

export async function updateNewsItem(
  accessToken: string,
  id: string,
  rawInput: unknown
): Promise<NewsItem> {
  const parsed = newsUpdateSchema.parse(rawInput);
  const existing = await newsRepo.getNewsById(id);
  if (!existing) {
    throw new AppError('Berita tidak ditemukan.', 404);
  }

  const updateData: newsRepo.UpdateNewsRecord = {};
  if (parsed.title !== undefined) updateData.title = parsed.title;
  if (parsed.slug !== undefined) {
    updateData.slug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.title ?? existing.title);
  }
  if (parsed.content !== undefined) updateData.content = parsed.content;
  if (parsed.image_url !== undefined) {
    updateData.image_url = normalizeOptionalUrl(parsed.image_url);
  }
  if (parsed.published_at !== undefined && parsed.published_at !== '') {
    const parsedDate = new Date(parsed.published_at);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Tanggal publikasi tidak valid.', 400);
    }
    updateData.published_at = parsedDate.toISOString();
  }

  try {
    const updated = await newsRepo.updateNews(accessToken, id, updateData);
    if (!updated) throw new AppError('Berita tidak ditemukan.', 404);
    return updated;
  } catch (err) {
    if (err instanceof Error && err.message === 'DUPLICATE_SLUG') {
      throw new AppError('Slug berita sudah digunakan. Silakan gunakan slug lain.', 409);
    }
    throw err;
  }
}

export async function removeNewsItem(accessToken: string, id: string): Promise<void> {
  const deleted = await newsRepo.deleteNews(accessToken, id);
  if (!deleted) {
    throw new AppError('Berita tidak ditemukan.', 404);
  }
}
