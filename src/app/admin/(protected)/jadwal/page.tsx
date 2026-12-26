import React from 'react';
import type { Metadata } from 'next';
import { getEventsList } from '@/services/events.service';
import { EventsManager } from '@/components/admin/EventsManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Jadwal',
};

export default async function AdminJadwalPage() {
  const items = await getEventsList().catch(() => []);
  return <EventsManager initialItems={items} />;
}
