'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { Eye, EyeOff, Globe, Loader2, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState('alex.rivers@globetrotter.io');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in your username/email and password');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (data?.user) {
        setUser(data.user);
      }

      router.push('/dashboard');
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {/* Brand Header */}
      <div className="mb-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/95 shadow-xl shadow-blue-500/20 mb-3 p-2 border border-white/40">
          <img src="/logo.png" alt="GlobeTrotter" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Globe<span className="text-blue-300">Trotter</span>
        </h1>
        <p className="text-blue-100/80 text-xs mt-1">Personalized Multi-City Travel Planning</p>
      </div>

      {/* Screen 1 Wireframe Card */}
      <div className="w-full max-w-sm bg-white/95 backdrop-blur-xl rounded-3xl p-7 sm:p-8 shadow-2xl border border-white/40 space-y-6">
        {/* Wireframe Circular "Photo" Avatar */}
        <div className="flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-slate-50 border-2 border-slate-200 flex items-center justify-center text-slate-400 shadow-inner overflow-hidden p-2">
            <img src="/logo.png" alt="GlobeTrotter" className="w-full h-full object-contain" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 mt-2 uppercase tracking-wider">
            User Login
          </span>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username / Email Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Username / Email:
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center justify-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Username or email"
                className="input-field !pl-11 !pr-4 text-xs py-3"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 block">
                Password:
              </label>
              <button
                type="button"
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                Forgot?
              </button>
            </div>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 flex items-center justify-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="input-field !pl-11 !pr-11 text-xs py-3"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs border border-red-100">
              {error}
            </div>
          )}

          {/* Screen 1 Login Button */}
          <button
            id="login-button"
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-3 text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Login <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider & Registration link */}
        <div className="pt-2 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="text-blue-600 hover:text-blue-700 font-bold underline"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
