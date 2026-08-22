'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { useThemeStore } from '@/stores/theme-store';
import Sidebar from '@/components/navigation/sidebar';
import Header from '@/components/navigation/header';
import VantaClouds from '@/components/ui/vanta-clouds';
import type { Profile } from '@/types';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setUser, isLoading } = useAuthStore();
  const { theme } = useThemeStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        setUser(profile as Profile || {
          id: user.id,
          full_name: user.user_metadata?.full_name || 'Alex Rivers',
          email: user.email || 'alex.rivers@globetrotter.io',
          phone: null,
          city: null,
          country: null,
          avatar_url: null,
          additional_info: null,
          preferences: null,
          is_admin: true,
          created_at: '',
          updated_at: '',
        });
      }
    };

    loadUser();
  }, [setUser]);

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full gradient-primary animate-pulse-soft mx-auto mb-4" />
          <p className="text-slate-400 text-sm font-medium">Loading GlobeTrotter...</p>
        </div>
      </div>
    );
  }

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen relative flex overflow-x-hidden transition-colors duration-300 ${
      isDark ? 'bg-slate-950/95 text-slate-100' : 'bg-slate-50/90 text-slate-800'
    }`}>
      {/* Dynamic Vanta.js CLOUDS2 Sky Shader Background */}
      {isDark ? (
        <VantaClouds
          key="vanta-midnight"
          skyColor="#0f172a"
          cloudColor="#1e293b"
          lightColor="#38bdf8"
          speed={0.65}
          opacity={0.8}
        />
      ) : (
        <VantaClouds
          key="vanta-daylight"
          skyColor="#7ec8e3"
          cloudColor="#adc8e6"
          lightColor="#ffffff"
          speed={0.6}
          opacity={0.55}
        />
      )}

      {/* Ambient Gradient Layer */}
      <div className={`fixed inset-0 pointer-events-none z-1 ${
        isDark
          ? 'bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/80'
          : 'bg-gradient-to-b from-white/30 via-transparent to-slate-100/40'
      }`} />

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 relative z-10 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <Header onMenuClick={() => setMobileOpen(!mobileOpen)} />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
