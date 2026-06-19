'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import clsx from 'clsx';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/leads',     label: 'Leads',     icon: '👥' },
  { href: '/reminders', label: 'Lembretes', icon: '🔔' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); router.push('/'); };
  const close = () => setOpen(false);

  const NavLinks = () => (
    <>
      {navItems.map(item => (
        <Link key={item.href} href={item.href} onClick={close}
          className={clsx(
            'flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors',
            pathname.startsWith(item.href)
              ? 'bg-accent/15 text-accent font-medium'
              : 'text-muted hover:text-white hover:bg-white/5'
          )}>
          <span className="text-lg">{item.icon}</span>
          {item.label}
        </Link>
      ))}
    </>
  );

  return (
    <>
      {/* ── Mobile top bar ── */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 bg-surface border-b border-border">
        <span className="font-mono text-lg font-bold text-white">
          Lead<span className="text-accent">Flow</span>
        </span>
        <button onClick={() => setOpen(true)} className="text-muted hover:text-white p-1" aria-label="Menu">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* ── Mobile drawer overlay ── */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
          <div className="relative w-64 bg-surface border-r border-border flex flex-col h-full z-10">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <span className="font-mono text-xl font-bold text-white">
                Lead<span className="text-accent">Flow</span>
              </span>
              <button onClick={close} className="text-muted hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              <NavLinks />
            </nav>
            <div className="p-4 border-t border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-sm font-bold text-accent">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{user?.name}</p>
                  <p className="text-xs text-muted font-mono">{user?.role}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-ghost w-full text-xs py-1.5">Sair</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex w-56 flex-shrink-0 bg-surface border-r border-border flex-col min-h-screen">
        <div className="p-5 border-b border-border">
          <h1 className="font-mono text-xl font-bold text-white">
            Lead<span className="text-accent">Flow</span>
          </h1>
          <p className="text-xs text-muted mt-0.5">CRM</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <NavLinks />
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">{user?.name}</p>
              <p className="text-xs text-muted font-mono">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-ghost w-full text-xs py-1.5">Sair</button>
        </div>
      </aside>
    </>
  );
}
