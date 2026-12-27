'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Image as ImageIcon,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import type { GalleryCategory, GalleryItem } from '@/types/database';
import { formatDateId } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface GalleryManagerProps {
  initialItems: GalleryItem[];
}

export function GalleryManager({ initialItems }: GalleryManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<GalleryItem[]>(initialItems);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('kegiatan');
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return items;
    if (filter === 'prestasi') return items.filter((i) => i.category === 'prestasi');
    return items.filter((i) => i.category !== 'prestasi');
  }, [items, filter]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const list = event.target.files ? Array.from(event.target.files) : [];
    setSelectedFiles(list);
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (selectedFiles.length === 0) {
      setError('Pilih minimal satu file gambar (JPG, PNG, atau WebP).');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption.trim());
      formData.append('category', category);
      for (const file of selectedFiles) {
        formData.append('files', file);
      }

      const response = await fetch('/api/gallery', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Gagal mengunggah foto.');
        return;
      }

      const uploaded = result.data as GalleryItem[];
      setItems((prev) => [...uploaded, ...prev]);
      setCaption('');
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast.success(
        `${uploaded.length} foto berhasil diunggah ke kategori ${
          category === 'prestasi' ? 'Prestasi' : 'Kegiatan'
        }.`
      );
    } catch {
      setError('Gagal menghubungi server. Silakan coba lagi.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const response = await fetch(`/api/gallery/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Gagal menghapus foto.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Foto berhasil dihapus dari galeri.');
      setDeleteTarget(null);
    } catch {
      setError('Gagal menghubungi server. Silakan coba lagi.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--page-rule)] pb-6">
        <h1 className="font-heading text-[28px] font-bold text-[var(--page-ink)]">
          Kelola Galeri Kegiatan &amp; Prestasi
        </h1>
        <p className="mt-1 text-sm text-[var(--page-ink-2)]">
          Unggah beberapa foto sekaligus (JPG, PNG, WebP, maks. 5 MB/file) ke Supabase
          Storage dan pisahkan antara dokumentasi kegiatan atau capaian prestasi.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-neutral-900">Unggah Foto Baru</h2>

        {error && (
          <div
            className="mt-4 flex items-start gap-2 rounded-base border border-danger/30 bg-neutral-50 p-3 text-sm text-danger"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="gallery-category"
                className="block text-sm font-medium text-neutral-900"
              >
                Kategori Foto
              </label>
              <select
                id="gallery-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white px-3 text-sm text-neutral-900 [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <option value="kegiatan">Kegiatan</option>
                <option value="prestasi">Prestasi</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="gallery-files"
                className="block text-sm font-medium text-neutral-900"
              >
                Pilih File Gambar (multi-file)
              </label>
              <input
                ref={fileInputRef}
                id="gallery-files"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="mt-1.5 block w-full cursor-pointer rounded-base border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 [color-scheme:light] file:mr-3 file:rounded-base file:border-0 file:bg-primary-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary-700 hover:file:bg-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              />
              {selectedFiles.length > 0 && (
                <p className="mt-1.5 text-xs text-neutral-600">
                  {selectedFiles.length} file dipilih:{' '}
                  {selectedFiles.map((f) => f.name).join(', ')}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="gallery-caption"
                className="block text-sm font-medium text-neutral-900"
              >
                Keterangan / Caption (opsional)
              </label>
              <input
                id="gallery-caption"
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={
                  category === 'prestasi'
                    ? 'Contoh: Juara 1 Pionering AGP 2026'
                    : 'Contoh: Apel Pembukaan Latihan Gabungan'
                }
                maxLength={300}
                className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white px-3 text-sm text-neutral-900 [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={uploading}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Unggah ke Galeri
            </Button>
          </div>
        </form>
      </Card>

      {/* Filter daftar galeri di dashboard */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { value: 'all', label: `Semua (${items.length})` },
            {
              value: 'kegiatan',
              label: `Kegiatan (${items.filter((i) => i.category !== 'prestasi').length})`,
            },
            {
              value: 'prestasi',
              label: `Prestasi (${items.filter((i) => i.category === 'prestasi').length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={cn(
              'h-9 border-[1.5px] px-3.5 text-xs font-bold transition-colors',
              filter === tab.value
                ? tab.value === 'prestasi'
                  ? 'border-[#0A130D] bg-[#E5B22B] text-[#0A130D]'
                  : 'border-[#0A130D] bg-[#1F5A36] text-[#F3F4F6]'
                : 'border-[var(--page-rule)] bg-[var(--page-surface)] text-[var(--page-ink)] hover:border-secondary-400'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          icon={filter === 'prestasi' ? Trophy : ImageIcon}
          title="Belum ada foto pada kategori ini"
          description="Unggah dokumentasi foto kegiatan atau prestasi melalui formulir di atas."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => {
            const isPrestasi = item.category === 'prestasi';
            return (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                  <img
                    src={item.image_url}
                    alt={item.caption || 'Foto galeri'}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={cn(
                      'absolute left-2.5 top-2.5 inline-flex items-center gap-1 border border-[#0A130D] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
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
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <p className="line-clamp-2 text-sm font-medium text-neutral-900">
                      {item.caption || 'Tanpa keterangan'}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatDateId(item.created_at)}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                    className="w-full"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus Foto
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri"
        description="Yakin ingin menghapus foto ini dari galeri publik dan Supabase Storage? Tindakan ini tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
