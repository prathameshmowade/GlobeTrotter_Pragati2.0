'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import {
  Compass,
  Map,
  Calendar,
  User,
  Users,
  PlusCircle,
  Shield,
  ChevronLeft,
  X,
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onMobileClose: () => void;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Compass },
  { href: '/trips', label: 'My Trips', icon: Map },
  { href: '/trips/new', label: 'Plan a Trip', icon: PlusCircle },
  { href: '/explore', label: 'Explore Cities', icon: Compass },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/community', label: 'Community', icon: Users },
  { href: '/profile', label: 'User Profile', icon: User },
];

export default function Sidebar({ collapsed, mobileOpen, onToggle, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  return (
    <aside
      className={cn(
        'fixed top-0 left-0 bottom-0 z-50 flex flex-col bg-white/95 backdrop-blur-xl border-r border-slate-200/80 shadow-xs',
        'transition-all duration-300 ease-in-out',
        collapsed ? 'w-20' : 'w-64',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Header / Brand */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-100 flex-shrink-0">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden group">
          <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center flex-shrink-0 shadow-xs overflow-hidden p-1.5 group-hover:scale-105 transition-transform">
            <img src="/logo.png" alt="GlobeTrotter Logo" className="w-full h-full object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="text-lg font-extrabold tracking-tight text-slate-900 block truncate">
                Globe<span className="text-blue-600">Trotter</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 block -mt-0.5 tracking-wider uppercase">
                Travel Planner
              </span>
            </div>
          )}
        </Link>

        {/* Mobile close */}
        <button
          onClick={onMobileClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Desktop toggle */}
        <button
          onClick={onToggle}
          className="hidden lg:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            className={cn('w-4 h-4 transition-transform duration-200', collapsed && 'rotate-180')}
          />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={cn(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all relative group',
                isActive
                  ? 'bg-blue-50/90 text-blue-700 font-bold border border-blue-100/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-blue-600" />
              )}
              <Icon className={cn('w-4 h-4 flex-shrink-0 transition-colors', isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700')} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        {/* Admin Link */}
        <Link
          href="/admin"
          onClick={onMobileClose}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all relative group',
            pathname === '/admin'
              ? 'bg-blue-50/90 text-blue-700 font-bold border border-blue-100/80 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900',
            collapsed && 'justify-center px-0'
          )}
          title={collapsed ? 'Admin Panel' : undefined}
        >
          {pathname === '/admin' && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-blue-600" />
          )}
          <Shield className={cn('w-4 h-4 flex-shrink-0 transition-colors', pathname === '/admin' ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700')} />
          {!collapsed && <span className="truncate">Admin Panel</span>}
        </Link>
      </nav>

      {/* User Footer Profile */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-100 flex-shrink-0">
          <Link
            href="/profile"
            className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200/60 transition-all"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-xs">
                {user?.full_name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate">
                {user?.full_name || 'Alex Rivers'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {user?.email || 'alex.rivers@globetrotter.io'}
              </p>
            </div>
          </Link>
        </div>
      )}
    </aside>
  );
}
