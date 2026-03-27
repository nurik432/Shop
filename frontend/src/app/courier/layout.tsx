'use client';

import { useCourierAuth } from '@/lib/courier-auth';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut, Package } from 'lucide-react';

export default function CourierLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout, user } = useCourierAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated() && !pathname.includes('/login')) {
        router.push('/courier/login');
      } else if (isAuthenticated() && pathname.includes('/login')) {
        router.push('/courier');
      }
    }
  }, [mounted, isAuthenticated, pathname, router]);

  if (!mounted) return null; // Avoid hydration mismatch

  return (
    <div className="min-h-screen bg-surface-100 flex flex-col font-sans">
      {/* Header for authenticated couriers */}
      {isAuthenticated() && (
        <header className="bg-primary text-white p-4 safe-top flex items-center justify-between shadow-md z-10 sticky top-0">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Package size={24} />
            <span>Кабинет Курьера</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium opacity-90">{user?.username}</span>
            <button 
              onClick={() => {
                logout();
                router.push('/courier/login');
              }}
              className="p-2 bg-white/10 rounded-xl hover:bg-white/20 active:scale-95 transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col ${!isAuthenticated() ? 'justify-center' : ''}`}>
        {children}
      </main>
    </div>
  );
}
