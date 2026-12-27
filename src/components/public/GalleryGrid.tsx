'use client';

import React, { useCallback, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Maximize2,
  Trophy,
} from 'lucide-react';
import type { GalleryItem } from '@/types/database';
import { formatDateId } from '@/lib/format';
import { useLightboxKeyboard } from '@/hooks/use-lightbox-keyboard';
import { cn } from '@/lib/utils';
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
        title="Belum ada foto"
        description="Galeri foto kegiatan & prestasi akan tampil di sini setelah Admin mengunggah dokumentasi."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const isPrestasi = item.category === 'prestasi';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="zine-card group relative flex flex-col overflow-hidden text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
              style={
                {
                  '--sh': isPrestasi ? '#E5B22B' : '#2F7D4C',
                } as React.CSSProperties
              }
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b-[2px] border-[#0A130D] bg-neutral-100">
                <img
                  src={item.image_url}
                  alt={item.caption || 'Dokumentasi Pramuka SMKN 1 Soreang'}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  className={cn(
                    'absolute left-2.5 top-2.5 inline-flex items-center gap-1 border-[1.5px] border-[#0A130D] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                    isPrestasi
                      ? 'bg-[#E5B22B] text-[#0A130D]'
                      : 'bg-[#1F5A36] text-[#F3F4F6]'
                  )}
                >
                  {isPrestasi ? (
                    <Trophy className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Camera className="h-3 w-3" aria-hidden="true" />
                  )}
                  {isPrestasi ? 'Prestasi' : 'Kegiatan'}
                </span>
                <div className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center border-[1.5px] border-[#0A130D] bg-neutral-950/75 text-on-primary opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="line-clamp-2 text-sm font-semibold text-[#0A130D]">
                  {item.caption ||
                    (isPrestasi
                      ? 'Dokumentasi Prestasi Pramuka'
                      : 'Dokumentasi Kegiatan Pramuka')}
                </p>
                <p className="mt-2 text-xs text-[#4A524D]">
                  {formatDateId(item.created_at)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <DialogContent className="max-w-4xl overflow-hidden border-neutral-800 bg-neutral-950 p-0 text-on-primary">
          {selected && selectedIndex !== null && (
            <>
              <div className="border-b border-neutral-800 px-5 py-3.5 pr-14">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                      selected.category === 'prestasi'
                        ? 'bg-[#E5B22B] text-[#0A130D]'
                        : 'bg-[#1F5A36] text-[#F3F4F6]'
                    )}
                  >
                    {selected.category === 'prestasi' ? 'Prestasi' : 'Kegiatan'}
                  </span>
                  <DialogTitle className="truncate font-sans text-sm font-semibold text-on-primary">
                    {selected.caption || 'Dokumentasi Pramuka SMKN 1 Soreang'}
                  </DialogTitle>
                </div>
                <DialogDescription className="mt-1 text-xs text-neutral-400">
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
                  alt={selected.caption || 'Dokumentasi Pramuka SMKN 1 Soreang'}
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
