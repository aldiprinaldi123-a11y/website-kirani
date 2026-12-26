import React from 'react';
import type { Metadata } from 'next';
import { getGalleryList } from '@/services/gallery.service';
import { GalleryManager } from '@/components/admin/GalleryManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Galeri',
};

export default async function AdminGaleriPage() {
  const items = await getGalleryList().catch(() => []);
  return <GalleryManager initialItems={items} />;
}
