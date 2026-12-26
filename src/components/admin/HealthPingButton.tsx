'use client';

import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';

export function HealthPingButton() {
  const [loading, setLoading] = useState(false);

  const handlePing = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/ping', { cache: 'no-store' });
      const data = await response.json();
      if (response.ok) {
        toast.success(`Database aktif (${data.latency_ms} ms, metode: ${data.method}).`);
      } else {
        toast.error(data.error || 'Koneksi database gagal.');
      }
    } catch {
      toast.error('Tidak dapat menghubungi endpoint /api/ping.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" loading={loading} onClick={handlePing}>
      <Activity className="h-4 w-4" aria-hidden="true" />
      Cek Koneksi /api/ping
    </Button>
  );
}
