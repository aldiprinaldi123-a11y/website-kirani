import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/supabase/auth';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return (
    <AdminShell
      userName={session.fullName}
      userEmail={session.email}
      userRole={session.role}
    >
      {children}
    </AdminShell>
  );
}
