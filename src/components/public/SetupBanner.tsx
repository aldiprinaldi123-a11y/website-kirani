import React from 'react';
import { Info } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export function SetupBanner() {
  if (isSupabaseConfigured()) {
    return null;
  }

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-2 sm:px-6">
      <div className="flex items-start gap-2.5 border-[1.5px] border-neutral-900 bg-secondary-100 px-4 py-2 text-xs font-medium text-neutral-900">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600" aria-hidden="true" />
        <p>
          Mode pratinjau lokal: variabel lingkungan Supabase belum diisi. Salin{' '}
          <code className="border border-neutral-900/20 bg-surface px-1 py-0.5 font-mono text-[11px]">
            .env.example
          </code>{' '}
          ke{' '}
          <code className="border border-neutral-900/20 bg-surface px-1 py-0.5 font-mono text-[11px]">
            .env.local
          </code>{' '}
          untuk memuat data langsung dari database.
        </p>
      </div>
    </div>
  );
}
