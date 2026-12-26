import { AppError } from '@/lib/http';
import { eventCreateSchema, eventUpdateSchema } from '@/lib/validators/schemas';
import * as eventsRepo from '@/repositories/events.repository';
import type { EventItem } from '@/types/database';

export async function getEventsList(limit?: number): Promise<EventItem[]> {
  return eventsRepo.listEvents(limit);
}

export async function getUpcomingEventsList(limit = 3): Promise<EventItem[]> {
  return eventsRepo.listUpcomingEvents(limit);
}

export async function createEventItem(
  accessToken: string,
  rawInput: unknown
): Promise<EventItem> {
  const parsed = eventCreateSchema.parse(rawInput);

  return eventsRepo.createEvent(accessToken, {
    title: parsed.title,
    date_start: new Date(parsed.date_start).toISOString(),
    date_end: new Date(parsed.date_end).toISOString(),
    location: parsed.location,
    description: parsed.description ?? '',
  });
}

export async function updateEventItem(
  accessToken: string,
  id: string,
  rawInput: unknown
): Promise<EventItem> {
  const parsed = eventUpdateSchema.parse(rawInput);
  const existing = await eventsRepo.getEventById(id);
  if (!existing) {
    throw new AppError('Jadwal kegiatan tidak ditemukan.', 404);
  }

  const nextStart = parsed.date_start ? new Date(parsed.date_start).toISOString() : existing.date_start;
  const nextEnd = parsed.date_end ? new Date(parsed.date_end).toISOString() : existing.date_end;

  if (Date.parse(nextEnd) < Date.parse(nextStart)) {
    throw new AppError('Waktu selesai tidak boleh lebih awal dari waktu mulai.', 400);
  }

  const updated = await eventsRepo.updateEvent(accessToken, id, {
    title: parsed.title,
    date_start: parsed.date_start ? nextStart : undefined,
    date_end: parsed.date_end ? nextEnd : undefined,
    location: parsed.location,
    description: parsed.description,
  });

  if (!updated) {
    throw new AppError('Jadwal kegiatan tidak ditemukan.', 404);
  }

  return updated;
}

export async function removeEventItem(accessToken: string, id: string): Promise<void> {
  const deleted = await eventsRepo.deleteEvent(accessToken, id);
  if (!deleted) {
    throw new AppError('Jadwal kegiatan tidak ditemukan.', 404);
  }
}
