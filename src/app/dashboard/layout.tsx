'use client';

import { useAuth, AuthProvider } from '@/hooks/useAuth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Swords,
  UploadCloud,
  FileText,
  Trophy,
  LogOut,
  Flame,
} from 'lucide-react';

function DashboardSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const links = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/teams', label: 'Master Tim', icon: Users },
    { href: '/dashboard/matches', label: 'Master Match', icon: Swords },
    { href: '/dashboard/upload', label: 'Upload Hasil', icon: UploadCloud },
    { href: '/dashboard/results', label: 'Riwayat', icon: FileText },
    { href: '/dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  return (
    <aside className="w-64 border-r border-surface-700/50 bg-surface-900/50 backdrop-blur-xl hidden md:flex flex-col">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-surface-700/50">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-600 to-accent-cyan shadow-sm shadow-primary-500/20">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold tracking-wide bg-gradient-to-r from-primary-400 to-accent-cyan bg-clip-text text-transparent">
            FF Tourney
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
                ${
                  isActive
                    ? 'bg-primary-500/10 text-primary-400 font-medium'
                    : 'text-surface-200/60 hover:bg-surface-800/50 hover:text-surface-200'
                }
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-500 rounded-r-full" />
              )}
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary-400' : 'text-surface-200/40 group-hover:text-surface-200/70'}`} />
              <span className="text-sm">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Area */}
      <div className="p-4 border-t border-surface-700/50">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-surface-800 flex items-center justify-center border border-surface-700">
            <span className="text-xs font-medium text-surface-200">
              {user?.email?.charAt(0).toUpperCase() || 'A'}
            </span>
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.email || 'admin@example.com'}</p>
            <p className="text-[10px] text-surface-200/40 uppercase tracking-wider">Administrator</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-surface-200/60 hover:bg-accent-rose/10 hover:text-accent-rose transition-colors text-sm"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect in useAuth, but keep null here
  }

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <DashboardContent>{children}</DashboardContent>
    </AuthProvider>
  );
}
