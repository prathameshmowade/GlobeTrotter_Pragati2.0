'use client';

import { create } from 'zustand';
import type { Profile } from '@/types';
import { mockProfile } from '@/lib/data/mock-db';

interface AuthState {
  user: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  setUser: (user: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

const getInitialUser = (): Profile | null => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('globetrotter_user');
      if (stored) return JSON.parse(stored);
    } catch {}
  }
  return mockProfile;
};

const initialUser = typeof window !== 'undefined' ? getInitialUser() : mockProfile;

export const useAuthStore = create<AuthState>((set) => ({
  user: initialUser,
  isAuthenticated: !!initialUser,
  isLoading: false,
  
  setUser: (user) => {
    if (typeof window !== 'undefined' && user) {
      try {
        localStorage.setItem('globetrotter_user', JSON.stringify(user));
      } catch {}
    }
    set({ user, isAuthenticated: !!user, isLoading: false });
  },
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('globetrotter_user');
        document.cookie = `globetrotter_session=; path=/; max-age=0; SameSite=Lax`;
      } catch {}
    }
    set({ user: null, isAuthenticated: false });
  },
}));
