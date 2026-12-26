import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as newsRepo from '@/repositories/news.repository';
import * as eventsRepo from '@/repositories/events.repository';
import * as boardRepo from '@/repositories/board-members.repository';
import { createNewsItem, removeNewsItem } from '@/services/news.service';
import { updateEventItem } from '@/services/events.service';
import { createBoardMemberItem } from '@/services/board-members.service';
import { AppError } from '@/lib/http';

vi.mock('@/repositories/news.repository', () => ({
  listNews: vi.fn(),
  getNewsBySlug: vi.fn(),
  getNewsById: vi.fn(),
  createNews: vi.fn(),
  updateNews: vi.fn(),
  deleteNews: vi.fn(),
}));

vi.mock('@/repositories/events.repository', () => ({
  listEvents: vi.fn(),
  listUpcomingEvents: vi.fn(),
  getEventById: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
}));

vi.mock('@/repositories/board-members.repository', () => ({
  listBoardMembers: vi.fn(),
  getBoardMemberById: vi.fn(),
  createBoardMember: vi.fn(),
  updateBoardMember: vi.fn(),
  deleteBoardMember: vi.fn(),
}));

describe('services layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates news item with auto-generated slug', async () => {
    vi.mocked(newsRepo.createNews).mockResolvedValue({
      id: '11111111-1111-4111-8111-111111111111',
      title: 'Latihan Gabungan Perdana',
      slug: 'latihan-gabungan-perdana',
      content: 'Kegiatan latihan gabungan perdana semester ini.',
      image_url: null,
      published_at: '2026-12-26T00:00:00.000Z',
      author_id: 'author-1',
    });

    const created = await createNewsItem('token', 'author-1', {
      title: 'Latihan Gabungan Perdana',
      content: 'Kegiatan latihan gabungan perdana semester ini.',
    });

    expect(newsRepo.createNews).toHaveBeenCalledWith(
      'token',
      expect.objectContaining({
        slug: 'latihan-gabungan-perdana',
        image_url: null,
        author_id: 'author-1',
      })
    );
    expect(created.slug).toBe('latihan-gabungan-perdana');
  });

  it('throws 404 when deleting nonexistent news item', async () => {
    vi.mocked(newsRepo.deleteNews).mockResolvedValue(false);

    await expect(
      removeNewsItem('token', '11111111-1111-4111-8111-111111111111')
    ).rejects.toThrow(AppError);
  });

  it('rejects updating event when new end date precedes existing start date', async () => {
    vi.mocked(eventsRepo.getEventById).mockResolvedValue({
      id: '22222222-2222-4222-8222-222222222222',
      title: 'Apel Pagi',
      date_start: '2026-12-30T08:00:00.000Z',
      date_end: '2026-12-30T10:00:00.000Z',
      location: 'Lapangan',
      description: '',
    });

    await expect(
      updateEventItem('token', '22222222-2222-4222-8222-222222222222', {
        date_end: '2026-12-30T06:00:00.000Z',
      })
    ).rejects.toThrow('Waktu selesai tidak boleh lebih awal dari waktu mulai.');
  });

  it('creates board member with normalized optional photo url', async () => {
    vi.mocked(boardRepo.createBoardMember).mockResolvedValue({
      id: '33333333-3333-4333-8333-333333333333',
      name: 'Nadia Putri',
      position: 'Pemangku Adat Putri',
      ambalan_type: 'R.A Kartini',
      photo_url: null,
      sort_order: 2,
    });

    await createBoardMemberItem('token', {
      name: 'Nadia Putri',
      position: 'Pemangku Adat Putri',
      ambalan_type: 'R.A Kartini',
      photo_url: '',
      sort_order: 2,
    });

    expect(boardRepo.createBoardMember).toHaveBeenCalledWith('token', {
      name: 'Nadia Putri',
      position: 'Pemangku Adat Putri',
      ambalan_type: 'R.A Kartini',
      photo_url: null,
      sort_order: 2,
    });
  });
});
