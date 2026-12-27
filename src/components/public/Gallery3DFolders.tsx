'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
  Trophy,
} from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '@/types/database';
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

type CategoryFilter = 'all' | GalleryCategory;

interface GalleryFolder {
  id: string;
  title: string;
  category: GalleryCategory;
  items: GalleryItem[];
}

export function Gallery3DFolders({ items }: Gallery3DFoldersProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<'folders' | 'grid'>('folders');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState<GalleryFolder | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  const counts = useMemo(
    () => ({
      all: items.length,
      kegiatan: items.filter((i) => i.category !== 'prestasi').length,
      prestasi: items.filter((i) => i.category === 'prestasi').length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (categoryFilter === 'all') return items;
    if (categoryFilter === 'prestasi') {
      return items.filter((i) => i.category === 'prestasi');
    }
    return items.filter((i) => i.category !== 'prestasi');
  }, [items, categoryFilter]);

  const folders = useMemo<GalleryFolder[]>(() => {
    const map = new Map<string, { title: string; category: GalleryCategory; items: GalleryItem[] }>();
    for (const item of filteredItems) {
      const cat: GalleryCategory = item.category === 'prestasi' ? 'prestasi' : 'kegiatan';
      const date = new Date(item.created_at);
      const monthLabel = Number.isNaN(date.getTime())
        ? 'Dokumentasi Lainnya'
        : date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      const key = `${cat}::${monthLabel}`;
      const existing = map.get(key) ?? { title: monthLabel, category: cat, items: [] };
      existing.items.push(item);
      map.set(key, existing);
    }

    return Array.from(map.values()).map((entry, idx) => ({
      id: `folder-${entry.category}-${idx}`,
      title: entry.title,
      category: entry.category,
      items: entry.items,
    }));
  }, [filteredItems]);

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

  const tabs: { value: CategoryFilter; label: string; count: number; icon: typeof Camera }[] = [
    { value: 'all', label: 'Semua', count: counts.all, icon: ImageIcon },
    { value: 'kegiatan', label: 'Kegiatan', count: counts.kegiatan, icon: Camera },
    { value: 'prestasi', label: 'Prestasi', count: counts.prestasi, icon: Trophy },
  ];

  return (
    <div className="space-y-8">
      {/* Bar Kategori Kegiatan vs Prestasi + Toggle Tampilan */}
      <div className="flex flex-col gap-4 border-b border-[var(--page-rule)] pb-5 md:flex-row md:items-center md:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter kategori galeri"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = categoryFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(tab.value)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 border-[1.5px] px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                  active
                    ? tab.value === 'prestasi'
                      ? 'border-[#0A130D] bg-[#E5B22B] text-[#0A130D] shadow-[3px_3px_0_#0A130D]'
                      : 'border-[#0A130D] bg-[#1F5A36] text-[#F3F4F6] shadow-[3px_3px_0_#0A130D]'
                    : 'border-[var(--page-rule)] bg-[var(--page-surface)] text-[var(--page-ink)] hover:border-secondary-400'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.5 text-xs font-bold tabular-nums',
                    active
                      ? tab.value === 'prestasi'
                        ? 'bg-[#0A130D] text-[#E5B22B]'
                        : 'bg-[#E5B22B] text-[#0A130D]'
                      : 'bg-[var(--page-rule)]'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex self-start border-[1.5px] border-[var(--page-rule)] bg-[var(--page-surface)] p-1 md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('folders')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold transition-colors',
              viewMode === 'folders'
                ? 'bg-[#E5B22B] text-[#0A130D]'
                : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
            )}
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Tampilan Album
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold transition-colors',
              viewMode === 'grid'
                ? 'bg-[#E5B22B] text-[#0A130D]'
                : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            Grid Foto
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={categoryFilter === 'prestasi' ? Trophy : ImageIcon}
          title={
            categoryFilter === 'prestasi'
              ? 'Belum ada foto prestasi'
              : categoryFilter === 'kegiatan'
                ? 'Belum ada foto kegiatan'
                : 'Belum ada foto kegiatan & prestasi'
          }
          description={
            categoryFilter === 'prestasi'
              ? 'Dokumentasi piala, sertifikat, dan capaian kejuaraan akan tampil di sini setelah Admin mengunggah foto berkategori Prestasi.'
              : 'Album dokumentasi akan terbentuk otomatis per bulan dan kategori setelah Admin mengunggah foto melalui Dashboard Admin.'
          }
        />
      ) : viewMode === 'grid' ? (
        <GalleryGrid items={filteredItems} />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => {
            const isHovered = hoveredId === folder.id;
            const previewItems = folder.items.slice(0, 5);
            const totalCount = previewItems.length;
            const middleIndex = (totalCount - 1) / 2;
            const isPrestasi = folder.category === 'prestasi';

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
                aria-label={`Buka album ${isPrestasi ? 'Prestasi' : 'Kegiatan'} ${folder.title} (${folder.items.length} foto)`}
                className="folder-3d-wrapper zine-card group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center p-8 transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400"
                style={
                  {
                    '--sh': isPrestasi ? '#E5B22B' : '#2F7D4C',
                  } as React.CSSProperties
                }
              >
                {/* Badge Kategori */}
                <span
                  className={cn(
                    'absolute right-4 top-4 inline-flex items-center gap-1 border-[1.5px] border-[#0A130D] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider',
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

                {/* Stage Folder 3D */}
                <div className="relative mb-5 mt-4 flex h-[155px] w-[200px] items-center justify-center">
                  {/* Back flap */}
                  <div
                    className={cn(
                      'absolute h-24 w-32 border-[1.5px] border-[#0A130D] shadow-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isPrestasi
                        ? 'bg-gradient-to-br from-[#E5B22B] to-[#A17B1E]'
                        : 'bg-gradient-to-br from-[#2F7D4C] to-[#164428]'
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
                      'absolute h-4 w-12 border-x-[1.5px] border-t-[1.5px] border-[#0A130D] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isPrestasi ? 'bg-[#C9A23A]' : 'bg-[#1F5A36]'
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
                            className="absolute h-24 w-20 overflow-hidden border-[1.5px] border-[#0A130D] bg-neutral-900 shadow-lg transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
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
                      'absolute h-24 w-32 border-[1.5px] border-[#0A130D] shadow-lg transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      isPrestasi
                        ? 'bg-gradient-to-br from-[#F5CE5E] to-[#C9A23A]'
                        : 'bg-gradient-to-br from-[#2F7D4C] to-[#1F5A36]'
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
                </div>

                <h3 className="font-heading text-lg font-bold capitalize text-[#0A130D]">
                  {folder.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#4A524D]">
                  {folder.items.length} foto {isPrestasi ? 'prestasi' : 'kegiatan'}
                </p>
                <span className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[#1F5A36]">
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
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                      activeFolder.category === 'prestasi'
                        ? 'bg-[#E5B22B] text-[#0A130D]'
                        : 'bg-[#1F5A36] text-[#F3F4F6]'
                    )}
                  >
                    {activeFolder.category === 'prestasi' ? 'Prestasi' : 'Kegiatan'}
                  </span>
                  <DialogTitle className="truncate font-heading text-base font-semibold text-on-primary">
                    {activeItem.caption || activeFolder.title}
                  </DialogTitle>
                </div>
                <DialogDescription className="mt-1 text-xs text-neutral-400">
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
