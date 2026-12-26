'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AmbalanType, BoardMember } from '@/types/database';
import { getInitials } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface BoardMembersManagerProps {
  initialItems: BoardMember[];
}

interface BoardFormState {
  name: string;
  position: string;
  ambalan_type: AmbalanType;
  photo_url: string;
  sort_order: string;
}

const emptyForm: BoardFormState = {
  name: '',
  position: '',
  ambalan_type: 'Ki Hajar',
  photo_url: '',
  sort_order: '0',
};

export function BoardMembersManager({ initialItems }: BoardMembersManagerProps) {
  const [items, setItems] = useState<BoardMember[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<BoardFormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [deleteTarget, setDeleteTarget] = useState<BoardMember | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEditForm = (item: BoardMember) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      position: item.position,
      ambalan_type: item.ambalan_type,
      photo_url: item.photo_url ?? '',
      sort_order: String(item.sort_order ?? 0),
    });
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  };

  const sortMembers = (list: BoardMember[]) =>
    [...list].sort((a, b) => {
      if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
      return a.name.localeCompare(b.name, 'id');
    });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.name.trim().length < 2) {
      setFieldErrors({ name: ['Nama pengurus minimal 2 karakter.'] });
      return;
    }
    if (form.position.trim().length < 2) {
      setFieldErrors({ position: ['Jabatan wajib diisi.'] });
      return;
    }

    setSubmitting(true);
    try {
      const url = editingId ? `/api/board-members/${editingId}` : '/api/board-members';
      const method = editingId ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          position: form.position.trim(),
          ambalan_type: form.ambalan_type,
          photo_url: form.photo_url.trim(),
          sort_order: Number.parseInt(form.sort_order || '0', 10) || 0,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Gagal menyimpan data pengurus.');
        if (result.details) setFieldErrors(result.details);
        return;
      }

      const saved = result.data as BoardMember;
      if (editingId) {
        setItems((prev) =>
          sortMembers(prev.map((item) => (item.id === editingId ? saved : item)))
        );
        toast.success('Data pengurus berhasil diperbarui.');
      } else {
        setItems((prev) => sortMembers([...prev, saved]));
        toast.success('Pengurus baru berhasil ditambahkan.');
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
      const response = await fetch(`/api/board-members/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Gagal menghapus data pengurus.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Data pengurus berhasil dihapus.');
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
          <h1 className="font-heading text-[28px] font-bold text-[var(--page-ink)]">Kelola Pengurus</h1>
          <p className="mt-1 text-sm text-[var(--page-ink-2)]">
            Perbarui struktur pengurus Dewan Ambalan Ki Hajar Dewantara dan R.A Kartini.
          </p>
        </div>
        <Button variant="accent" onClick={openCreateForm}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Pengurus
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
              {editingId ? 'Edit Data Pengurus' : 'Tambah Pengurus Baru'}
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
                <label htmlFor="member-name" className="block text-sm font-medium text-neutral-900">
                  Nama Lengkap
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Rizky Pratama Putra"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="member-position"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Jabatan
                </label>
                <input
                  id="member-position"
                  type="text"
                  value={form.position}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, position: e.target.value }))
                  }
                  placeholder="Contoh: Pradana Putra"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.position && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.position[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="member-ambalan"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Ambalan
                </label>
                <select
                  id="member-ambalan"
                  value={form.ambalan_type}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      ambalan_type: e.target.value as AmbalanType,
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                >
                  <option value="Ki Hajar">Ki Hajar Dewantara</option>
                  <option value="R.A Kartini">R.A Kartini</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="member-order"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Urutan Tampil
                </label>
                <input
                  id="member-order"
                  type="number"
                  min={0}
                  max={999}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sort_order: e.target.value }))
                  }
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                />
              </div>

              <div>
                <label
                  htmlFor="member-photo"
                  className="block text-sm font-medium text-neutral-900"
                >
                  URL Foto (opsional)
                </label>
                <input
                  id="member-photo"
                  type="url"
                  value={form.photo_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, photo_url: e.target.value }))
                  }
                  placeholder="https://..."
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-white text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                />
                {fieldErrors.photo_url && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.photo_url[0]}</p>
                )}
              </div>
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Pengurus'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada data pengurus"
          description="Klik tombol Tambah Pengurus untuk menyusun struktur Dewan Ambalan."
        />
      ) : (
        <div className="overflow-x-auto rounded-base border border-neutral-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 border-b border-neutral-200 bg-neutral-50 text-neutral-700">
              <tr>
                <th className="px-4 py-3 font-semibold w-20 text-right">Urutan</th>
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Jabatan</th>
                <th className="px-4 py-3 font-semibold">Ambalan</th>
                <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 text-right tabular-nums text-neutral-500">
                    {item.sort_order}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.photo_url ? (
                        <img
                          src={item.photo_url}
                          alt={item.name}
                          loading="lazy"
                          className="h-8 w-8 shrink-0 rounded-full border border-neutral-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                          {getInitials(item.name)}
                        </div>
                      )}
                      <span className="font-medium text-neutral-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">{item.position}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={item.ambalan_type === 'Ki Hajar' ? 'primary' : 'secondary'}
                    >
                      {item.ambalan_type === 'Ki Hajar'
                        ? 'Ki Hajar Dewantara'
                        : 'R.A Kartini'}
                    </Badge>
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
        title="Hapus Data Pengurus"
        description={`Yakin ingin menghapus "${deleteTarget?.name ?? ''}" dari daftar pengurus? Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
