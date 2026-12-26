'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { NewsItem } from '@/types/database';
import { formatDateId, toDateTimeLocalValue } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface NewsManagerProps {
  initialItems: NewsItem[];
}

interface NewsFormState {
  title: string;
  slug: string;
  content: string;
  image_url: string;
  published_at: string;
}

const emptyForm: NewsFormState = {
  title: '',
  slug: '',
  content: '',
  image_url: '',
  published_at: '',
};

export function NewsManager({ initialItems }: NewsManagerProps) {
  const [items, setItems] = useState<NewsItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<NewsFormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEditForm = (item: NewsItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      content: item.content,
      image_url: item.image_url ?? '',
      published_at: toDateTimeLocalValue(item.published_at),
    });
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.title.trim().length < 3) {
      setFieldErrors({ title: ['Judul berita minimal 3 karakter.'] });
      return;
    }
    if (form.content.trim().length < 10) {
      setFieldErrors({ content: ['Isi berita minimal 10 karakter.'] });
      return;
    }

    setSubmitting(true);
    try {
      const url = editingId ? `/api/news/${editingId}` : '/api/news';
      const method = editingId ? 'PATCH' : 'POST';
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        content: form.content.trim(),
        image_url: form.image_url.trim(),
        published_at: form.published_at
          ? new Date(form.published_at).toISOString()
          : undefined,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Gagal menyimpan berita.');
        if (result.details) setFieldErrors(result.details);
        return;
      }

      if (editingId) {
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? (result.data as NewsItem) : item))
        );
        toast.success('Berita berhasil diperbarui.');
      } else {
        setItems((prev) => [result.data as NewsItem, ...prev]);
        toast.success('Berita baru berhasil ditambahkan.');
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch {
      setError('Gagal menghubungi server. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      const response = await fetch(`/api/news/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Gagal menghapus berita.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Berita berhasil dihapus.');
      setDeleteTarget(null);
    } catch {
      setError('Gagal menghubungi server. Silakan coba lagi.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--page-rule)] pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[28px] font-bold text-[var(--page-ink)]">Kelola Berita</h1>
          <p className="mt-1 text-sm text-[var(--page-ink-2)]">
            Buat, sunting, dan hapus berita atau pengumuman resmi ambalan.
          </p>
        </div>
        <Button variant="accent" onClick={openCreateForm}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Berita
        </Button>
      </div>

      {error && !formOpen && (
        <div
          className="flex items-center gap-2 rounded-base border border-danger/30 bg-white p-3 text-sm text-danger"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {formOpen && (
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">
              {editingId ? 'Edit Berita' : 'Tambah Berita Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Tutup form"
              className="rounded-base p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div
              className="mb-4 flex items-start gap-2 rounded-base border border-danger/30 bg-neutral-50 p-3 text-sm text-danger"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="news-title" className="block text-sm font-medium text-neutral-900">
                  Judul Berita
                </label>
                <input
                  id="news-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Contoh: Pembukaan Latihan Gabungan"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.title[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="news-slug" className="block text-sm font-medium text-neutral-900">
                  Slug URL (opsional)
                </label>
                <input
                  id="news-slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="otomatis-dari-judul"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                />
                {fieldErrors.slug && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.slug[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="news-image" className="block text-sm font-medium text-neutral-900">
                  URL Gambar Sampul (opsional)
                </label>
                <input
                  id="news-image"
                  type="url"
                  value={form.image_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, image_url: e.target.value }))
                  }
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                />
                {fieldErrors.image_url && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.image_url[0]}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="news-published"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Tanggal Publikasi (opsional)
                </label>
                <input
                  id="news-published"
                  type="datetime-local"
                  value={form.published_at}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, published_at: e.target.value }))
                  }
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="news-content" className="block text-sm font-medium text-neutral-900">
                Isi Berita
              </label>
              <textarea
                id="news-content"
                rows={6}
                value={form.content}
                onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Tulis isi berita atau pengumuman lengkap..."
                className="mt-1.5 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] p-3 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                required
              />
              {fieldErrors.content && (
                <p className="mt-1 text-xs text-danger">{fieldErrors.content[0]}</p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => setFormOpen(false)}
                disabled={submitting}
              >
                Batal
              </Button>
              <Button type="submit" loading={submitting}>
                {editingId ? 'Simpan Perubahan' : 'Publikasikan Berita'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="Belum ada berita"
          description="Klik tombol Tambah Berita untuk mulai mempublikasikan informasi kegiatan."
        />
      ) : (
        <div className="overflow-x-auto rounded-base border border-neutral-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 border-b border-neutral-200 bg-neutral-50 text-neutral-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Judul</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-neutral-900">{item.title}</p>
                    <p className="text-xs text-neutral-500">/berita/{item.slug}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-600">
                    {formatDateId(item.published_at)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEditForm(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Berita"
        description={`Yakin ingin menghapus berita "${deleteTarget?.title ?? ''}"? Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
