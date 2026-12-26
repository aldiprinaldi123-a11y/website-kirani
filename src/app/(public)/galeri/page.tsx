import React from 'react';
import type { Metadata } from 'next';
import { getGalleryList } from '@/services/gallery.service';
import { Reveal } from '@/components/motion/Reveal';
import { Gallery3DFolders } from '@/components/public/Gallery3DFolders';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Galeri Foto',
  description:
    'Dokumentasi foto kegiatan Pramuka SMKN 1 Soreang dalam tampilan Folder 3D interaktif dan grid foto.',
};

export default async function GaleriPage() {
  const items = await getGalleryList().catch(() => []);

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 sm:py-14">
      <header className="border-b border-[var(--page-rule)] pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--page-ink-3)]">
          Galeri Kegiatan
        </p>
        <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--page-ink)]">
          Dokumentasi{' '}
          <em className="font-serif text-[1.08em] font-normal italic text-[var(--page-ink-accent)]">
            foto
          </em>
        </h1>
        <p className="mt-3 max-w-[68ch] text-base text-[var(--page-ink-2)]">
          Arahkan kursor ke album Folder 3D untuk melihat pratinjau kartu foto, atau beralih
          ke tampilan Grid Foto.
        </p>
      </header>

      <Reveal className="mt-10">
        <Gallery3DFolders items={items} />
      </Reveal>
    </div>
  );
}
