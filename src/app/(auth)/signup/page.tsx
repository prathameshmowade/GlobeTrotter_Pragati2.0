'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { Eye, EyeOff, Globe, Loader2, Mail, Lock, User, Phone, MapPin, FileText, ArrowRight, Camera } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    country: '',
    additionalInfo: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter your First Name and Last Name');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Please enter your Email Address');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: `${formData.firstName} ${formData.lastName}`,
            phone: formData.phone,
            city: formData.city,
            country: formData.country,
            additional_info: formData.additionalInfo,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (data?.user) {
        useAuthStore.getState().setUser(data.user);
      }

      router.push('/dashboard');
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full py-4">
      {/* Brand Header */}
      <div className="mb-4 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/95 shadow-lg shadow-blue-500/20 mb-2 p-1.5 border border-white/40">
          <img src="/logo.png" alt="GlobeTrotter" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Globe<span className="text-blue-300">Trotter</span>
        </h1>
        <p className="text-blue-100/80 text-xs mt-0.5">Registration Screen (Screen 2)</p>
      </div>

      {/* Screen 2 Wireframe Card */}
      <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/40 space-y-5">
        {/* Wireframe Circular Photo Placeholder */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-400 shadow-inner cursor-pointer hover:border-blue-400 transition-colors">
              <User className="w-9 h-9 text-slate-400" />
            </div>
            <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
              <Camera className="w-3 h-3" />
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-500 mt-2">
            Upload Photo
          </span>
        </div>

        <form onSubmit={handleSignup} className="space-y-3.5">
          {/* Row 1: [ First Name ] [ Last Name ] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                First Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-firstname"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  placeholder="First Name"
                  className="input-field !pl-9.5 text-xs py-2.5"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Last Name
              </label>
              <input
                id="signup-lastname"
                type="text"
                value={formData.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
                placeholder="Last Name"
                className="input-field text-xs py-2.5"
                required
              />
            </div>
          </div>

          {/* Row 2: [ Email Address ] [ Phone Number ] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="input-field !pl-9.5 text-xs py-2.5"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <Phone className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="input-field !pl-9.5 text-xs py-2.5"
                />
              </div>
            </div>
          </div>

          {/* Row 3: [ City ] [ Country ] */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                City
              </label>
              <div className="relative flex items-center">
                <MapPin className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. San Francisco"
                  className="input-field !pl-9.5 text-xs py-2.5"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Country
              </label>
              <input
                id="signup-country"
                type="text"
                value={formData.country}
                onChange={(e) => updateField('country', e.target.value)}
                placeholder="e.g. United States"
                className="input-field text-xs py-2.5"
              />
            </div>
          </div>

          {/* Row 4: [ Additional Information .... ] */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Additional Information ....
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <textarea
                id="signup-additional"
                value={formData.additionalInfo}
                onChange={(e) => updateField('additionalInfo', e.target.value)}
                placeholder="Share your travel style, dietary preferences, or bucket list destinations..."
                rows={2}
                className="input-field !pl-9.5 text-xs py-2.5 resize-none"
              />
            </div>
          </div>

          {/* Password Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Min 6 chars"
                  className="input-field !pl-9.5 !pr-9 text-xs py-2.5"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-confirm-password"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Confirm password"
                  className="input-field !pl-9.5 text-xs py-2.5"
                  required
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600 text-xs border border-red-100">
              {error}
            </div>
          )}

          {/* Screen 2 Register Users Button */}
          <div className="pt-2">
            <button
              id="signup-button"
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-500/25"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering User...
                </>
              ) : (
                'Register Users'
              )}
            </button>
          </div>
        </form>

        {/* Login link */}
        <div className="pt-2 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-blue-600 hover:text-blue-700 font-bold underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
