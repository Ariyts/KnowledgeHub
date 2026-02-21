'use client';

import { AppLayout } from '@/components/knowledge-hub';
import { Toaster } from '@/components/ui/sonner';

export default function Home() {
  return (
    <>
      <AppLayout />
      <Toaster position="bottom-right" />
    </>
  );
}
