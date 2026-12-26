'use client';

import React, { useCallback, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2 } from 'lucide-react';
import type { GalleryItem } from '@/types/database';
import { formatDateId } from '@/lib/format';
import { useLightboxKeyboard } from '@/hooks/use-lightbox-keyboard';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface GalleryGridProps {
  items: GalleryItem[];
}

export function GalleryGrid({ items }: GalleryGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selected = selectedIndex !== null ? items[selectedIndex] ?? null : null;

  const handleClose = useCallback(() => setSelectedIndex(null), []);
  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);
  const handleNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length
    );
  }, [items.length]);

  useLightboxKeyboard({
    isOpen: selected !== null,
    onClose: handleClose,
    onPrev: handlePrev,
    onNext: handleNext,
  });

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ImageIcon}
        title="Belum ada foto kegiatan"
        description="Galeri foto kegiatan Ambalan Ki Hajar Dewantara dan R.A Kartini akan tampil di sini setelah Admin mengunggah dokumentasi."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(index)}
            className="group relative flex flex-col overflow-hidden rounded-base border border-neutral-200 bg-surface text-left transition-colors hover:border-primary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
              <img
                src={item.image_url}
                alt={item.caption || 'Dokumentasi kegiatan Pramuka SMKN 1 Soreang'}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-base bg-neutral-950/65 text-on-primary opacity-0 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <p className="line-clamp-2 text-sm font-medium text-neutral-900">
                {item.caption || 'Dokumentasi Kegiatan Pramuka'}
              </p>
              <p className="mt-2 text-xs text-neutral-500">
                {formatDateId(item.created_at)}
              </p>
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <DialogContent className="max-w-4xl border-neutral-800 bg-neutral-950 p-0 text-on-primary overflow-hidden">
          {selected && selectedIndex !== null && (
            <>
              <div className="border-b border-neutral-800 px-5 py-3.5 pr-14">
                <DialogTitle className="font-sans text-sm font-semibold text-on-primary truncate">
                  {selected.caption || 'Dokumentasi Kegiatan Pramuka'}
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-400">
                  Foto {selectedIndex + 1} dari {items.length} ·{' '}
                  {formatDateId(selected.created_at)}
                </DialogDescription>
              </div>

              <div className="relative flex min-h-[300px] items-center justify-center bg-neutral-950 p-4">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/80 text-on-primary transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}

                <img
                  src={selected.image_url}
                  alt={selected.caption || 'Dokumentasi kegiatan Pramuka SMKN 1 Soreang'}
                  className="max-h-[68vh] w-auto max-w-full rounded-base object-contain"
                />

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/80 text-on-primary transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
