import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getAdminSession } from '@/lib/supabase/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { LoginForm } from '@/components/admin/LoginForm';
import { Card } from '@/components/ui/Card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Login Admin',
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--page)] px-4 py-10 text-[var(--page-ink)]">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="rounded-2xl border border-[var(--page-rule)] bg-surface p-3 shadow-md">
            <img
              src="/images/kirani-color.png"
              alt="Logo Ambalan KIRANI"
              width={64}
              height={72}
              fetchPriority="high"
              className="h-16 w-auto object-contain"
            />
          </div>
          <h1 className="mt-4 font-heading text-3xl font-bold text-[var(--page-ink)]">
            Login Admin KIRANI
          </h1>
          <p className="mt-1 text-sm text-[var(--page-ink-2)]">
            Khusus Pembina &amp; Pengurus Ambalan Ki Hajar Dewantara &amp; R.A Kartini
          </p>
        </div>

        <Card className="rounded-2xl p-6 text-neutral-900 shadow-lg">
          <LoginForm supabaseConfigured={isSupabaseConfigured()} />
        </Card>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--page-ink-accent)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Portal Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
