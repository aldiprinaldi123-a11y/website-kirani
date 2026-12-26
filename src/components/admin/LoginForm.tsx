'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface LoginFormProps {
  supabaseConfigured: boolean;
}

export function LoginForm({ supabaseConfigured }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error || 'Login gagal. Periksa email dan password Anda.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!supabaseConfigured && (
        <div
          className="flex items-start gap-2.5 rounded-base border border-secondary-200 bg-secondary-50 p-3 text-sm text-secondary-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-secondary-600" />
          <p>
            Supabase belum dikonfigurasi. Lengkapi{' '}
            <code className="rounded bg-secondary-100 px-1 text-xs">.env.local</code>{' '}
            sebelum melakukan login admin.
          </p>
        </div>
      )}

      {error && (
        <div
          className="flex items-start gap-2.5 rounded-base border border-danger/30 bg-neutral-50 p-3 text-sm text-danger"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-sm font-medium text-neutral-900"
        >
          Email Admin
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="pembina@smkn1soreang.sch.id"
          required
          disabled={loading}
          className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-background px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:bg-neutral-100"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-neutral-900"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
          required
          disabled={loading}
          className="mt-1.5 h-10 w-full rounded-base border border-neutral-300 bg-background px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:bg-neutral-100"
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={loading}
        disabled={!supabaseConfigured}
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        Masuk ke Dashboard
      </Button>
    </form>
  );
}
