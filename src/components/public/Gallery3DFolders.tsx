'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
} from 'lucide-react';
import type { GalleryItem } from '@/types/database';
import { formatDateId } from '@/lib/format';
import { useLightboxKeyboard } from '@/hooks/use-lightbox-keyboard';
import { cn } from '@/lib/utils';
import { GalleryGrid } from './GalleryGrid';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface Gallery3DFoldersProps {
  items: GalleryItem[];
}

interface GalleryFolder {
  id: string;
  title: string;
  items: GalleryItem[];
  accent: 'forest' | 'gold';
}

export function Gallery3DFolders({ items }: Gallery3DFoldersProps) {
  const [viewMode, setViewMode] = useState<'folders' | 'grid'>('folders');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState<GalleryFolder | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const folders = useMemo<GalleryFolder[]>(() => {
    const map = new Map<string, GalleryItem[]>();
    for (const item of items) {
      const date = new Date(item.created_at);
      const key = Number.isNaN(date.getTime())
        ? 'Dokumentasi Lainnya'
        : date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      const existing = map.get(key) ?? [];
      existing.push(item);
      map.set(key, existing);
    }

    return Array.from(map.entries()).map(([title, groupItems], idx) => ({
      id: `folder-${idx}`,
      title,
      items: groupItems,
      accent: idx % 2 === 0 ? 'forest' : 'gold',
    }));
  }, [items]);

  const activeItems = activeFolder?.items ?? [];
  const activeItem = activeItems[slideIndex] ?? null;

  const openFolder = (folder: GalleryFolder, startIdx = 0) => {
    setActiveFolder(folder);
    setSlideIndex(startIdx);
  };

  const closeLightbox = useCallback(() => {
    setActiveFolder(null);
    setSlideIndex(0);
  }, []);

  const prevSlide = useCallback(() => {
    if (activeItems.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length);
  }, [activeItems.length]);

  const nextSlide = useCallback(() => {
    if (activeItems.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % activeItems.length);
  }, [activeItems.length]);

  useLightboxKeyboard({
    isOpen: activeFolder !== null,
    onClose: closeLightbox,
    onPrev: prevSlide,
    onNext: nextSlide,
  });

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ImageIcon}
        title="Belum ada foto kegiatan"
        description="Album folder 3D akan terbentuk otomatis per bulan setelah Admin mengunggah dokumentasi kegiatan melalui Dashboard Admin."
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Toggle tampilan */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[var(--page-ink-2)]">
          Menampilkan <strong className="text-[var(--page-ink)]">{items.length}</strong>{' '}
          foto dalam{' '}
          <strong className="text-[var(--page-ink)]">{folders.length}</strong> album.
        </p>

        <div className="inline-flex items-center gap-1 rounded-full border border-[var(--page-rule)] bg-[var(--page-surface)] p-1">
          <button
            type="button"
            onClick={() => setViewMode('folders')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              viewMode === 'folders'
                ? 'bg-secondary-400 text-primary-900'
                : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
            )}
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Folder 3D
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              viewMode === 'grid'
                ? 'bg-secondary-400 text-primary-900'
                : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Grid Foto
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <GalleryGrid items={items} />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => {
            const isHovered = hoveredId === folder.id;
            const previewItems = folder.items.slice(0, 5);
            const totalCount = previewItems.length;
            const middleIndex = (totalCount - 1) / 2;
            const isGold = folder.accent === 'gold';

            return (
              <div
                key={folder.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setHoveredId(folder.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(folder.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => openFolder(folder, 0)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openFolder(folder, 0);
                  }
                }}
                aria-label={`Buka album ${folder.title} (${folder.items.length} foto)`}
                className="folder-3d-wrapper group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-[26px] border border-[var(--page-rule)] bg-[var(--page-surface)] p-8 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-secondary-400 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
                style={{
                  transform: isHovered ? 'scale(1.03) rotate(-1deg)' : 'scale(1) rotate(0deg)',
                }}
              >
                {/* Stage Folder 3D */}
                <div className="relative mb-5 flex h-[155px] w-[200px] items-center justify-center">
                  {/* Back flap */}
                  <div
                    className={cn(
                      'absolute h-24 w-32 rounded-lg border border-white/15 shadow-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isGold
                        ? 'bg-gradient-to-br from-secondary-500 to-secondary-700'
                        : 'bg-gradient-to-br from-primary-500 to-primary-700'
                    )}
                    style={{
                      zIndex: 10,
                      transformOrigin: 'bottom center',
                      transform: isHovered ? 'rotateX(-20deg) scaleY(1.05)' : 'rotateX(0deg)',
                    }}
                  />

                  {/* Tab */}
                  <div
                    className={cn(
                      'absolute h-4 w-12 rounded-t-md border-x border-t border-white/15 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isGold ? 'bg-secondary-600' : 'bg-primary-600'
                    )}
                    style={{
                      top: 'calc(50% - 48px - 12px)',
                      left: 'calc(50% - 64px + 16px)',
                      zIndex: 10,
                      transformOrigin: 'bottom center',
                      transform: isHovered
                        ? 'rotateX(-28deg) translateY(-3px)'
                        : 'rotateX(0deg)',
                    }}
                  />

                  {/* Kartu Foto yang Mengipas Keluar */}
                  <div
                    className="absolute"
                    style={{
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      zIndex: 20,
                    }}
                  >
                    <div className="relative h-0 w-0">
                      {previewItems.map((photo, idx) => {
                        const factor =
                          totalCount > 1 ? (idx - middleIndex) / middleIndex : 0;
                        const rotation = factor * 24;
                        const tx = factor * 76;
                        const ty = Math.abs(factor) * 10;

                        return (
                          <div
                            key={photo.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              openFolder(folder, idx);
                            }}
                            className="absolute h-24 w-20 overflow-hidden rounded-lg border border-white/25 bg-neutral-900 shadow-lg transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                            style={{
                              left: '-40px',
                              top: '-48px',
                              zIndex: 10 + idx,
                              transitionDelay: `${idx * 40}ms`,
                              opacity: isHovered ? 1 : 0,
                              transform: isHovered
                                ? `translateY(calc(-84px + ${ty}px)) translateX(${tx}px) rotate(${rotation}deg) scale(1)`
                                : 'translateY(0px) translateX(0px) rotate(0deg) scale(0.45)',
                            }}
                          >
                            <img
                              src={photo.image_url}
                              alt={photo.caption || folder.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Front flap */}
                  <div
                    className={cn(
                      'absolute h-24 w-32 rounded-lg border border-white/25 shadow-lg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isGold
                        ? 'bg-gradient-to-br from-secondary-300 to-secondary-500'
                        : 'bg-gradient-to-br from-primary-400 to-primary-600'
                    )}
                    style={{
                      top: 'calc(50% - 48px + 4px)',
                      zIndex: 30,
                      transformOrigin: 'bottom center',
                      transform: isHovered
                        ? 'rotateX(34deg) translateY(10px)'
                        : 'rotateX(0deg)',
                    }}
                  />
                  <div
                    className="pointer-events-none absolute h-24 w-32 rounded-lg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      top: 'calc(50% - 48px + 4px)',
                      zIndex: 31,
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.35) 0%, transparent 60%)',
                      transformOrigin: 'bottom center',
                      transform: isHovered
                        ? 'rotateX(34deg) translateY(10px)'
                        : 'rotateX(0deg)',
                    }}
                  />
                </div>

                <h3 className="font-heading text-lg font-bold capitalize text-[var(--page-ink)]">
                  {folder.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--page-ink-2)]">
                  {folder.items.length} foto dokumentasi
                </p>
                <span className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--page-ink-accent)]">
                  {isHovered ? 'Klik untuk membuka' : 'Arahkan / Ketuk'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Carousel Dialog */}
      <Dialog
        open={activeFolder !== null}
        onOpenChange={(open) => {
          if (!open) closeLightbox();
        }}
      >
        <DialogContent className="max-w-4xl overflow-hidden border-neutral-800 bg-neutral-950 p-0 text-on-primary">
          {activeFolder && activeItem && (
            <>
              <div className="border-b border-neutral-800 px-5 py-3.5 pr-14">
                <DialogTitle className="truncate font-heading text-base font-semibold text-on-primary">
                  {activeItem.caption || activeFolder.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-400">
                  {activeFolder.title} · Foto {slideIndex + 1} dari {activeItems.length} ·{' '}
                  {formatDateId(activeItem.created_at)}
                </DialogDescription>
              </div>

              <div className="relative flex min-h-[320px] items-center justify-center bg-neutral-950 p-4">
                {activeItems.length > 1 && (
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/85 text-on-primary transition-colors hover:bg-neutral-800"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}

                <img
                  src={activeItem.image_url}
                  alt={activeItem.caption || activeFolder.title}
                  className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
                />

                {activeItems.length > 1 && (
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/85 text-on-primary transition-colors hover:bg-neutral-800"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {activeItems.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 border-t border-neutral-800 py-3">
                  {activeItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Lihat foto ke-${idx + 1}`}
                      className={cn(
                        'h-2 rounded-full transition-all',
                        idx === slideIndex
                          ? 'w-6 bg-secondary-400'
                          : 'w-2 bg-neutral-600 hover:bg-neutral-400'
                      )}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
