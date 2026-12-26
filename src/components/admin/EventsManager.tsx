'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Pencil,
  Plus,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { EventItem } from '@/types/database';
import { formatDateTimeId, toDateTimeLocalValue } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EventCalendar } from '@/components/calendar/EventCalendar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';

interface EventsManagerProps {
  initialItems: EventItem[];
}

interface EventFormState {
  title: string;
  date_start: string;
  date_end: string;
  location: string;
  description: string;
}

const emptyForm: EventFormState = {
  title: '',
  date_start: '',
  date_end: '',
  location: '',
  description: '',
};

export function EventsManager({ initialItems }: EventsManagerProps) {
  const [items, setItems] = useState<EventItem[]>(initialItems);
  const [displayMode, setDisplayMode] = useState<'calendar' | 'table'>('calendar');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreateForm = (defaultStartIso?: string) => {
    setEditingId(null);
    if (defaultStartIso) {
      const start = new Date(defaultStartIso);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      setForm({
        ...emptyForm,
        date_start: toDateTimeLocalValue(start.toISOString()),
        date_end: toDateTimeLocalValue(end.toISOString()),
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEditForm = (item: EventItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      date_start: toDateTimeLocalValue(item.date_start),
      date_end: toDateTimeLocalValue(item.date_end),
      location: item.location,
      description: item.description,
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
      setFieldErrors({ title: ['Nama kegiatan minimal 3 karakter.'] });
      return;
    }
    if (!form.date_start || !form.date_end) {
      setError('Waktu mulai dan waktu selesai wajib diisi.');
      return;
    }
    if (Date.parse(form.date_end) < Date.parse(form.date_start)) {
      setFieldErrors({
        date_end: ['Waktu selesai tidak boleh lebih awal dari waktu mulai.'],
      });
      return;
    }
    if (form.location.trim().length < 2) {
      setFieldErrors({ location: ['Lokasi wajib diisi.'] });
      return;
    }

    setSubmitting(true);
    try {
      const url = editingId ? `/api/events/${editingId}` : '/api/events';
      const method = editingId ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          date_start: new Date(form.date_start).toISOString(),
          date_end: new Date(form.date_end).toISOString(),
          location: form.location.trim(),
          description: form.description.trim(),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Gagal menyimpan jadwal.');
        if (result.details) setFieldErrors(result.details);
        return;
      }

      const saved = result.data as EventItem;
      if (editingId) {
        setItems((prev) =>
          prev
            .map((item) => (item.id === editingId ? saved : item))
            .sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start))
        );
        toast.success('Jadwal kegiatan berhasil diperbarui.');
      } else {
        setItems((prev) =>
          [...prev, saved].sort(
            (a, b) => Date.parse(a.date_start) - Date.parse(b.date_start)
          )
        );
        toast.success('Jadwal kegiatan baru berhasil ditambahkan.');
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
      const response = await fetch(`/api/events/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Gagal menghapus jadwal.');
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Jadwal kegiatan berhasil dihapus.');
      setDeleteTarget(null);
      setFormOpen(false);
      setEditingId(null);
    } catch {
      setError('Gagal menghubungi server. Silakan coba lagi.');
    } finally {
      setDeleting(false);
    }
  };

  const now = Date.now();
  const editingItem = editingId ? items.find((i) => i.id === editingId) ?? null : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--page-rule)] pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-[28px] font-bold text-[var(--page-ink)]">
            Kelola Jadwal
          </h1>
          <p className="mt-1 text-sm text-[var(--page-ink-2)]">
            Klik tanggal kosong pada kalender untuk menambah jadwal, atau klik agenda untuk
            edit/hapus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-[var(--page-rule)] bg-[var(--page-surface)] p-1">
            <button
              type="button"
              onClick={() => setDisplayMode('calendar')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                displayMode === 'calendar'
                  ? 'bg-secondary-400 text-primary-900'
                  : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
              )}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Kalender
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('table')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                displayMode === 'table'
                  ? 'bg-secondary-400 text-primary-900'
                  : 'text-[var(--page-ink-2)] hover:text-[var(--page-ink)]'
              )}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Tabel
            </button>
          </div>

          <Button variant="accent" onClick={() => openCreateForm()}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Jadwal
          </Button>
        </div>
      </div>

      {error && !formOpen && (
        <div
          className="flex items-center gap-2 rounded-base border border-danger/30 bg-surface p-3 text-sm text-danger"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {formOpen && (
        <Card className="p-6 text-neutral-900 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-xl font-semibold text-neutral-900">
              {editingId ? 'Edit Jadwal Kegiatan' : 'Tambah Jadwal Baru'}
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
                <label
                  htmlFor="event-title"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Nama Kegiatan
                </label>
                <input
                  id="event-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Contoh: Pelantikan Penegak Bantara"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-surface text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.title[0]}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="event-location"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Lokasi
                </label>
                <input
                  id="event-location"
                  type="text"
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="Contoh: Lapangan Utama SMKN 1 Soreang"
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-surface text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.location && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.location[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="event-start"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Waktu Mulai
                </label>
                <input
                  id="event-start"
                  type="datetime-local"
                  value={form.date_start}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date_start: e.target.value }))
                  }
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-surface text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.date_start && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.date_start[0]}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="event-end"
                  className="block text-sm font-medium text-neutral-900"
                >
                  Waktu Selesai
                </label>
                <input
                  id="event-end"
                  type="datetime-local"
                  value={form.date_end}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date_end: e.target.value }))
                  }
                  className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-surface text-neutral-900 [color-scheme:light] px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  required
                />
                {fieldErrors.date_end && (
                  <p className="mt-1 text-xs text-danger">{fieldErrors.date_end[0]}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="event-desc"
                className="block text-sm font-medium text-neutral-900"
              >
                Deskripsi Kegiatan (opsional)
              </label>
              <textarea
                id="event-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Catatan perlengkapan, seragam, atau agenda singkat..."
                className="mt-1.5 w-full rounded-base border border-neutral-300 bg-surface text-neutral-900 [color-scheme:light] p-3 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {editingItem && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(editingItem)}
                    disabled={submitting}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus Jadwal
                  </Button>
                )}
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  variant="secondary"
                  onClick={() => setFormOpen(false)}
                  disabled={submitting}
                >
                  Batal
                </Button>
                <Button type="submit" loading={submitting}>
                  {editingId ? 'Simpan Perubahan' : 'Simpan Jadwal'}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {displayMode === 'calendar' ? (
        <EventCalendar
          events={items}
          mode="admin"
          onCreateClick={(iso) => openCreateForm(iso)}
          onEventClick={(ev) => openEditForm(ev)}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Belum ada jadwal kegiatan"
          description="Klik tombol Tambah Jadwal untuk menjadwalkan kegiatan ambalan."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-surface text-neutral-900">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 border-b border-neutral-200 bg-neutral-50 text-neutral-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Kegiatan</th>
                <th className="whitespace-nowrap px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Lokasi</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {items.map((item) => {
                const isUpcoming = Date.parse(item.date_end) >= now;
                return (
                  <tr key={item.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3 font-medium text-neutral-900">
                      {item.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-neutral-600">
                      <p>{formatDateTimeId(item.date_start)}</p>
                      <p className="text-neutral-500">
                        s.d. {formatDateTimeId(item.date_end)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{item.location}</td>
                    <td className="px-4 py-3">
                      <Badge variant={isUpcoming ? 'success' : 'neutral'}>
                        {isUpcoming ? 'Mendatang' : 'Selesai'}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Jadwal Kegiatan"
        description={`Yakin ingin menghapus jadwal "${deleteTarget?.title ?? ''}"? Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
