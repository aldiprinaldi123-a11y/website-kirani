'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Image as ImageIcon,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import type { GalleryItem } from '@/types/database';
import { formatDateId } from '@/lib/format';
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
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      toast.success(`${uploaded.length} foto berhasil diunggah ke galeri.`);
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
        <h1 className="font-heading text-[28px] font-bold text-[var(--page-ink)]">Kelola Galeri</h1>
        <p className="mt-1 text-sm text-[var(--page-ink-2)]">
          Unggah beberapa foto sekaligus (JPG, PNG, WebP, maks. 5 MB/file) ke Supabase
          Storage dan kelola dokumentasi publik.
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="gallery-files"
                className="block text-sm font-medium text-neutral-900"
              >
                Pilih File Gambar (bisa multi-file)
              </label>
              <input
                ref={fileInputRef}
                id="gallery-files"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="mt-1.5 block w-full cursor-pointer rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 py-2 text-sm file:mr-3 file:rounded-base file:border-0 file:bg-primary-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary-700 hover:file:bg-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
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
                placeholder="Contoh: Apel Pembukaan Latihan Gabungan"
                maxLength={300}
                className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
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

      {items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="Galeri masih kosong"
          description="Unggah dokumentasi foto kegiatan pertama Anda melalui formulir di atas."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                <img
                  src={item.image_url}
                  alt={item.caption || 'Foto galeri'}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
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
          ))}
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
