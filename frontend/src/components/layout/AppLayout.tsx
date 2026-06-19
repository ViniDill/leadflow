'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from '@/components/layout/Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, restore } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    restore().then(() => {
      if (!localStorage.getItem('token')) router.push('/');
    });
  }, [restore, router]);

  if (!user) return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-muted font-mono text-sm">Carregando...</div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar />
      {/* pt-14 no mobile para compensar o top bar fixo */}
      <main className="flex-1 overflow-auto p-4 md:p-6 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
