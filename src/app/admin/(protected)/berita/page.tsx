import React from 'react';
import type { Metadata } from 'next';
import { getNewsList } from '@/services/news.service';
import { NewsManager } from '@/components/admin/NewsManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Berita',
};

export default async function AdminBeritaPage() {
  const items = await getNewsList().catch(() => []);
  return <NewsManager initialItems={items} />;
}
