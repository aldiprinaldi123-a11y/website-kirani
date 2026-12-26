'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';

interface LoginFormProps {
  supabaseConfigured: boolean;
}

export function LoginForm({ supabaseConfigured }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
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
        setError(payload.error || 'Login gagal. Periksa email dan kata sandi Anda.');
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
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {!supabaseConfigured && (
        <div
          className="flex items-start gap-2.5 border-[1.5px] border-[#0A130D] bg-[#FEF3C7] p-3 text-sm text-[#0A130D]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7D5D15]" />
          <p>Layanan autentikasi belum siap. Hubungi administrator.</p>
        </div>
      )}

      {error && (
        <div
          className="flex items-start gap-2.5 border-[1.5px] border-[#DC2626] bg-[#FEF2F2] p-3 text-sm font-medium text-[#991B1B]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-xs font-bold uppercase tracking-[0.1em] text-[#0A130D]"
        >
          Email Admin
        </label>
        <div className="relative mt-2">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A524D]"
            aria-hidden="true"
          />
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Masukkan email admin"
            required
            disabled={loading}
            className="h-11 w-full border-[1.5px] border-[#0A130D] bg-white pl-10 pr-3.5 text-sm font-medium text-[#0A130D] placeholder:font-normal placeholder:text-[#636A73] [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5A36] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[#ECEEF1] disabled:text-[#636A73]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-xs font-bold uppercase tracking-[0.1em] text-[#0A130D]"
        >
          Kata Sandi
        </label>
        <div className="relative mt-2">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A524D]"
            aria-hidden="true"
          />
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan kata sandi"
            required
            disabled={loading}
            className="h-11 w-full border-[1.5px] border-[#0A130D] bg-white pl-10 pr-11 text-sm font-medium text-[#0A130D] placeholder:font-normal placeholder:text-[#636A73] [color-scheme:light] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5A36] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[#ECEEF1] disabled:text-[#636A73]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#4A524D] transition-colors hover:bg-[#ECEEF1] hover:text-[#0A130D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5A36]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !supabaseConfigured}
        className="inline-flex h-11 w-full items-center justify-center gap-2 border-[2px] border-[#0A130D] bg-[#1F5A36] px-5 text-sm font-bold text-[#F3F4F6] shadow-[4px_4px_0_#0A130D] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-[#164428] hover:shadow-[2px_2px_0_#0A130D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B22B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
      </button>
    </form>
  );
}
