import React from 'react';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { SetupBanner } from '@/components/public/SetupBanner';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[84px]">
        <SetupBanner />
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}
