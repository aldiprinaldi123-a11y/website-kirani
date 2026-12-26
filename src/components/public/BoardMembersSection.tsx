'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import type { AmbalanType, BoardMember } from '@/types/database';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';

interface BoardMembersSectionProps {
  members: BoardMember[];
}

type FilterValue = 'ALL' | AmbalanType;

export function BoardMembersSection({ members }: BoardMembersSectionProps) {
  const [filter, setFilter] = useState<FilterValue>('ALL');

  const filteredMembers = useMemo(() => {
    if (filter === 'ALL') return members;
    return members.filter((member) => member.ambalan_type === filter);
  }, [members, filter]);

  const counts = useMemo(() => {
    return {
      all: members.length,
      kiHajar: members.filter((m) => m.ambalan_type === 'Ki Hajar').length,
      kartini: members.filter((m) => m.ambalan_type === 'R.A Kartini').length,
    };
  }, [members]);

  const tabs: { value: FilterValue; label: string; count: number }[] = [
    { value: 'ALL', label: 'Semua Ambalan', count: counts.all },
    { value: 'Ki Hajar', label: 'Ki Hajar Dewantara', count: counts.kiHajar },
    { value: 'R.A Kartini', label: 'R.A Kartini', count: counts.kartini },
  ];

  return (
    <div>
      <div
        className="flex flex-wrap items-center gap-2 pb-6"
        role="tablist"
        aria-label="Filter pengurus berdasarkan ambalan"
      >
        {tabs.map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.value)}
              className={cn(
                'relative inline-flex h-10 items-center gap-2 border-[1.5px] px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400',
                active
                  ? 'border-[#0A130D] text-[#0A130D]'
                  : 'border-[var(--page-rule)] bg-[var(--page-surface)] text-[var(--page-ink)] hover:border-secondary-400'
              )}
            >
              {active && (
                <motion.span
                  layoutId="board-filter-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-[#E5B22B]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              <span
                className={cn(
                  'relative z-10 px-1.5 py-0.5 text-xs font-bold tabular-nums',
                  active ? 'bg-[#0A130D] text-[#F3F4F6]' : 'bg-[var(--page-rule)]'
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada data pengurus"
          description="Data struktur pengurus Dewan Ambalan belum tersedia untuk pilihan ini. Admin dapat menambahkannya melalui Dashboard Admin."
        />
      ) : (
        <div className="zine-card overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b-[2px] border-[#0A130D] bg-[#1F5A36] text-[#F3F4F6]">
              <tr>
                <th className="w-14 px-4 py-3 text-right font-semibold">No</th>
                <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                <th className="px-4 py-3 font-semibold">Jabatan</th>
                <th className="px-4 py-3 font-semibold">Ambalan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A130D]/20 bg-[var(--paper)] text-[#0A130D]">
              {filteredMembers.map((member, index) => (
                <tr key={member.id} className="hover:bg-[#E5B22B]/20">
                  <td className="px-4 py-3 text-right font-mono text-xs text-[#4A524D]">
                    {String(index + 1).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                          width={36}
                          height={36}
                          loading="lazy"
                          className="h-9 w-9 shrink-0 border-[1.5px] border-[#0A130D] object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#1F5A36] text-xs font-bold text-[#E5B22B]">
                          {getInitials(member.name)}
                        </div>
                      )}
                      <span className="font-semibold">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#2D3630]">{member.position}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={member.ambalan_type === 'Ki Hajar' ? 'primary' : 'secondary'}
                    >
                      {member.ambalan_type === 'Ki Hajar'
                        ? 'Ki Hajar Dewantara'
                        : 'R.A Kartini'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
