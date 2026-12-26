import React from 'react';
import type { Metadata } from 'next';
import { getBoardMembersList } from '@/services/board-members.service';
import { BoardMembersManager } from '@/components/admin/BoardMembersManager';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kelola Pengurus',
};

export default async function AdminPengurusPage() {
  const items = await getBoardMembersList().catch(() => []);
  return <BoardMembersManager initialItems={items} />;
}
