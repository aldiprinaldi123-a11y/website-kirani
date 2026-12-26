'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid3X3,
  List,
  MapPin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { EventItem } from '@/types/database';
import { formatDateTimeId } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';

export type CalendarViewMode = 'month' | 'week' | 'day' | 'list';
type StatusFilter = 'all' | 'upcoming' | 'past';

interface EventCalendarProps {
  events: EventItem[];
  mode: 'public' | 'admin';
  onCreateClick?: (defaultStartIso?: string) => void;
  onEventClick?: (event: EventItem) => void;
}

const WEEKDAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function EventCalendar({
  events,
  mode,
  onCreateClick,
  onEventClick,
}: EventCalendarProps) {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [view, setView] = useState<CalendarViewMode>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const nowMs = Date.now();

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (q) {
        const matches =
          ev.title.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q) ||
          (ev.description && ev.description.toLowerCase().includes(q));
        if (!matches) return false;
      }

      const isUpcoming = Date.parse(ev.date_end) >= nowMs;
      if (statusFilter === 'upcoming' && !isUpcoming) return false;
      if (statusFilter === 'past' && isUpcoming) return false;
      return true;
    });
  }, [events, searchQuery, statusFilter, nowMs]);

  const titleLabel = useMemo(() => {
    if (view === 'month') {
      return currentDate.toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
      });
    }
    if (view === 'week') {
      const start = new Date(currentDate);
      start.setDate(currentDate.getDate() - currentDate.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return `${start.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      })} - ${end.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`;
    }
    if (view === 'day') {
      return currentDate.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    return 'Semua Agenda';
  }, [currentDate, view]);

  const navigate = (direction: -1 | 1) => {
    const next = new Date(currentDate);
    if (view === 'month') {
      next.setMonth(next.getMonth() + direction);
    } else if (view === 'week') {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setDate(next.getDate() + direction);
    }
    setCurrentDate(next);
  };

  const handleOpenEvent = (ev: EventItem) => {
    if (mode === 'admin' && onEventClick) {
      onEventClick(ev);
    } else {
      setSelectedEvent(ev);
    }
  };

  const handleSlotClick = (date: Date, hour = 9) => {
    if (mode !== 'admin' || !onCreateClick) return;
    const slot = new Date(date);
    slot.setHours(hour, 0, 0, 0);
    onCreateClick(slot.toISOString());
  };

  const monthCells = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const totalCells = firstDayIndex + daysInMonth > 35 ? 42 : 35;

    return Array.from({ length: totalCells }, (_, i) => {
      if (i < firstDayIndex) {
        const day = prevDays - firstDayIndex + i + 1;
        return { date: new Date(year, month - 1, day), inMonth: false };
      }
      if (i >= firstDayIndex + daysInMonth) {
        const day = i - (firstDayIndex + daysInMonth) + 1;
        return { date: new Date(year, month + 1, day), inMonth: false };
      }
      const day = i - firstDayIndex + 1;
      return { date: new Date(year, month, day), inMonth: true };
    });
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() - currentDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [currentDate]);

  const hours = useMemo(() => Array.from({ length: 14 }, (_, i) => i + 7), []);
  const today = new Date();

  const viewOptions: { id: CalendarViewMode; label: string; icon: typeof Calendar }[] = [
    { id: 'month', label: 'Bulan', icon: Calendar },
    { id: 'week', label: 'Minggu', icon: Grid3X3 },
    { id: 'day', label: 'Hari', icon: Clock },
    { id: 'list', label: 'Daftar', icon: List },
  ];

  return (
    <div className="rounded-[24px] border border-neutral-200 bg-surface p-4 text-neutral-900 shadow-sm sm:p-6">
      {/* Header Navigasi & Switcher */}
      <div className="flex flex-col gap-4 border-b border-neutral-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <h2 className="font-heading text-xl font-bold capitalize tracking-tight text-primary-600 sm:text-2xl">
            {titleLabel}
          </h2>
          {view !== 'list' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Periode sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-surface text-neutral-700 transition-colors hover:bg-neutral-100"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentDate(new Date())}
                className="inline-flex h-8 items-center justify-center rounded-md border border-neutral-200 bg-surface px-3 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => navigate(1)}
                aria-label="Periode berikutnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-surface text-neutral-700 transition-colors hover:bg-neutral-100"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* Select mobile */}
          <select
            aria-label="Pilih tampilan kalender"
            value={view}
            onChange={(e) => setView(e.target.value as CalendarViewMode)}
            className="h-10 rounded-lg border border-neutral-200 bg-surface px-3 text-sm font-medium text-neutral-800 sm:hidden"
          >
            <option value="month">Tampilan Bulan</option>
            <option value="week">Tampilan Minggu</option>
            <option value="day">Tampilan Hari</option>
            <option value="list">Tampilan Daftar</option>
          </select>

          {/* Toggle desktop */}
          <div className="hidden items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-1 sm:flex">
            {viewOptions.map((opt) => {
              const Icon = opt.icon;
              const active = view === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setView(opt.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    active
                      ? 'bg-primary-500 text-on-primary shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {mode === 'admin' && onCreateClick && (
            <Button size="sm" onClick={() => onCreateClick()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Jadwal
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar Pencarian & Filter Status */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kegiatan atau lokasi..."
            aria-label="Cari jadwal kegiatan"
            className="h-10 w-full rounded-lg border border-neutral-200 bg-surface pl-9 pr-9 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'upcoming', label: 'Mendatang' },
              { id: 'past', label: 'Selesai' },
            ] as { id: StatusFilter; label: string }[]
          ).map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  'h-9 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors',
                  active
                    ? 'border-secondary-500 bg-secondary-400 text-primary-900'
                    : 'border-neutral-200 bg-surface text-neutral-700 hover:bg-neutral-50'
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Kontainer Tampilan Kalender */}
      <div className="mt-4">
        {view === 'month' && (
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200">
            <div className="grid grid-cols-7 gap-px">
              {WEEKDAYS_ID.map((day) => (
                <div
                  key={day}
                  className="bg-neutral-50 py-2 text-center text-xs font-semibold text-neutral-600"
                >
                  {day}
                </div>
              ))}
              {monthCells.map((cell, idx) => {
                const isTodayCell = isSameDay(cell.date, today);
                const dayEvents = filteredEvents.filter((ev) =>
                  isSameDay(new Date(ev.date_start), cell.date)
                );

                return (
                  <div
                    key={idx}
                    onClick={
                      mode === 'admin' ? () => handleSlotClick(cell.date, 9) : undefined
                    }
                    className={cn(
                      'flex min-h-[88px] flex-col gap-1 p-1.5 transition-colors sm:min-h-[110px]',
                      cell.inMonth ? 'bg-surface' : 'bg-neutral-50/70 text-neutral-400',
                      mode === 'admin' && 'cursor-pointer hover:bg-primary-50/50'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          isTodayCell && 'bg-primary-500 font-bold text-on-primary'
                        )}
                      >
                        {cell.date.getDate()}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 overflow-hidden">
                      {dayEvents.slice(0, 3).map((ev) => {
                        const isUpcoming = Date.parse(ev.date_end) >= nowMs;
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEvent(ev);
                            }}
                            className={cn(
                              'flex w-full items-center gap-1 truncate rounded border px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-80',
                              isUpcoming
                                ? 'border-primary-200 bg-primary-50 text-primary-700'
                                : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                            )}
                          >
                            <span
                              className={cn(
                                'h-1.5 w-1.5 shrink-0 rounded-full',
                                isUpcoming ? 'bg-secondary-500' : 'bg-neutral-400'
                              )}
                            />
                            <span className="truncate">{ev.title}</span>
                          </button>
                        );
                      })}
                      {dayEvents.length > 3 && (
                        <span className="px-1 text-[10px] font-semibold text-neutral-500">
                          +{dayEvents.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'week' && (
          <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-surface">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 border-b border-neutral-200 bg-neutral-50 py-2.5 text-center">
                {weekDays.map((d) => {
                  const isTodayCol = isSameDay(d, today);
                  return (
                    <div key={d.toISOString()} className="px-1">
                      <span className="block text-[11px] font-semibold uppercase text-neutral-500">
                        {d.toLocaleDateString('id-ID', { weekday: 'short' })}
                      </span>
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                          isTodayCol
                            ? 'bg-primary-500 text-on-primary'
                            : 'text-neutral-800'
                        )}
                      >
                        {d.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid min-h-[380px] grid-cols-7 divide-x divide-neutral-100">
                {weekDays.map((d) => {
                  const dayEvents = filteredEvents.filter((ev) =>
                    isSameDay(new Date(ev.date_start), d)
                  );
                  return (
                    <div
                      key={d.toISOString()}
                      onClick={
                        mode === 'admin' ? () => handleSlotClick(d, 9) : undefined
                      }
                      className={cn(
                        'flex flex-col gap-2 p-2',
                        mode === 'admin' && 'cursor-pointer hover:bg-primary-50/40'
                      )}
                    >
                      {dayEvents.map((ev) => {
                        const isUpcoming = Date.parse(ev.date_end) >= nowMs;
                        const time = new Date(ev.date_start).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEvent(ev);
                            }}
                            className={cn(
                              'w-full rounded-lg border p-2 text-left transition-shadow hover:shadow-sm',
                              isUpcoming
                                ? 'border-secondary-300 bg-secondary-50 text-primary-900'
                                : 'border-neutral-200 bg-neutral-100 text-neutral-700'
                            )}
                          >
                            <p className="truncate text-xs font-bold">{ev.title}</p>
                            <p className="mt-1 flex items-center gap-1 text-[10px] text-neutral-600">
                              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {time}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {view === 'day' && (
          <div className="overflow-hidden rounded-xl border border-neutral-200 bg-surface">
            <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-50 px-4 py-3">
              <span className="text-sm font-semibold capitalize text-neutral-800">
                {titleLabel}
              </span>
              <span className="text-xs font-medium text-neutral-500">
                {
                  filteredEvents.filter((ev) =>
                    isSameDay(new Date(ev.date_start), currentDate)
                  ).length
                }{' '}
                kegiatan
              </span>
            </div>
            <div className="max-h-[480px] divide-y divide-neutral-100 overflow-y-auto">
              {hours.map((hour) => {
                const hourEvents = filteredEvents.filter((ev) => {
                  const dt = new Date(ev.date_start);
                  return isSameDay(dt, currentDate) && dt.getHours() === hour;
                });

                return (
                  <div
                    key={hour}
                    onClick={
                      mode === 'admin'
                        ? () => handleSlotClick(currentDate, hour)
                        : undefined
                    }
                    className={cn(
                      'flex min-h-[60px] items-start gap-3 p-3',
                      mode === 'admin' && 'cursor-pointer hover:bg-primary-50/40'
                    )}
                  >
                    <span className="w-14 shrink-0 text-xs font-semibold tabular-nums text-neutral-500">
                      {String(hour).padStart(2, '0')}:00
                    </span>
                    <div className="flex flex-1 flex-col gap-2">
                      {hourEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEvent(ev);
                          }}
                          className="flex flex-col justify-between gap-2 rounded-lg border border-secondary-300 bg-secondary-50 p-3 text-left transition-shadow hover:shadow-sm sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-bold text-primary-800">
                              {ev.title}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-600">
                              {ev.location}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-neutral-600">
                            {formatDateTimeId(ev.date_start)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'list' && (
          <div>
            {filteredEvents.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Tidak ada agenda yang cocok"
                description="Coba ubah kata kunci pencarian atau filter status di atas."
              />
            ) : (
              <div className="space-y-3">
                {[...filteredEvents]
                  .sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start))
                  .map((ev) => {
                    const dt = new Date(ev.date_start);
                    const isUpcoming = Date.parse(ev.date_end) >= nowMs;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => handleOpenEvent(ev)}
                        className="flex w-full flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-left transition-colors hover:border-secondary-400 hover:bg-secondary-50/50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-primary-500 text-on-primary">
                            <span className="text-[10px] font-bold uppercase leading-none opacity-80">
                              {dt.toLocaleDateString('id-ID', { month: 'short' })}
                            </span>
                            <span className="font-heading text-lg font-bold leading-tight">
                              {dt.getDate()}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-neutral-900">
                              {ev.title}
                            </h3>
                            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                {formatDateTimeId(ev.date_start)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                {ev.location}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Badge variant={isUpcoming ? 'success' : 'neutral'}>
                          {isUpcoming ? 'Mendatang' : 'Selesai'}
                        </Badge>
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal detail publik (read-only) */}
      <Dialog
        open={selectedEvent !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      >
        <DialogContent className="max-w-md">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="mb-1">
                  <Badge
                    variant={
                      Date.parse(selectedEvent.date_end) >= nowMs ? 'success' : 'neutral'
                    }
                  >
                    {Date.parse(selectedEvent.date_end) >= nowMs
                      ? 'Mendatang'
                      : 'Selesai'}
                  </Badge>
                </div>
                <DialogTitle>{selectedEvent.title}</DialogTitle>
                <DialogDescription className="pt-1">
                  Detail agenda kegiatan resmi Pramuka SMKN 1 Soreang.
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-neutral-900">
                      {formatDateTimeId(selectedEvent.date_start)}
                    </p>
                    <p className="text-xs text-neutral-500">
                      s.d. {formatDateTimeId(selectedEvent.date_end)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary-700" aria-hidden="true" />
                  <span>{selectedEvent.location}</span>
                </div>
              </div>

              {selectedEvent.description && (
                <p className="mt-4 text-sm leading-relaxed text-neutral-700">
                  {selectedEvent.description}
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
