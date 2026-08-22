'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { formatDateRange, formatCurrency } from '@/lib/utils';
import type { Trip } from '@/types';
import Link from 'next/link';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Save,
  Loader2,
  Camera,
  Calendar,
  Eye,
  FileText,
  Check,
  Moon,
} from 'lucide-react';
import ThemeToggle from '@/components/ui/theme-toggle';

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [fullName, setFullName] = useState(user?.full_name || 'Alex Rivers');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 234-5678');
  const [city, setCity] = useState(user?.city || 'San Francisco');
  const [country, setCountry] = useState(user?.country || 'United States');
  const [additionalInfo, setAdditionalInfo] = useState(user?.additional_info || 'Passionate travel photographer and foodie.');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setTrips(data as Trip[]);
      setIsLoadingTrips(false);
    };
    fetchTrips();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);

    const supabase = createClient();
    const updated = {
      full_name: fullName,
      phone,
      city,
      country,
      additional_info: additionalInfo,
    };

    await supabase.from('profiles').update(updated).eq('id', user.id);
    setUser({ ...user, ...updated });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    setIsSaving(false);
  };

  const preplannedTrips = trips.filter((t) => t.status === 'upcoming' || t.status === 'draft');
  const previousTrips = trips.filter((t) => t.status === 'completed' || t.status === 'ongoing');

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <User className="w-6 h-6 text-blue-600" />
          User Profile Pages
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">Manage your personal information and view saved journeys.</p>
      </div>

      {/* Screen 7 Wireframe Top Card: Left Circular Image & Right User Details */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Column: Image of the User */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-4 text-center border-b md:border-b-0 md:border-r border-slate-100 pb-6 md:pb-0">
            <div className="relative">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full gradient-primary flex items-center justify-center text-white text-4xl font-extrabold shadow-lg shadow-blue-500/20 ring-4 ring-white">
                {fullName.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <button
                type="button"
                className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:scale-105 transition-all"
                title="Change Avatar"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-lg font-bold text-slate-800 mt-3">{fullName}</h2>
            <p className="text-xs text-slate-400">{user?.email || 'alex.rivers@globetrotter.io'}</p>
            <span className="mt-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
              Verified Traveler
            </span>
          </div>

          {/* Right Column: User Details with appropriate option to edit those information */}
          <div className="md:col-span-8 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                User Details with appropriate option to edit those information....
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Keep your contact preferences and profile data up to date.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="input-field !pl-9 text-xs py-2"
                      required
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={user?.email || 'alex.rivers@globetrotter.io'}
                      disabled
                      className="input-field !pl-9 text-xs py-2 bg-slate-100 text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="input-field !pl-9 text-xs py-2"
                    />
                  </div>
                </div>

                {/* City & Country */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">City / Country</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="input-field text-xs py-2"
                    />
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                      className="input-field text-xs py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Additional Information</label>
                <textarea
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Tell us about your favorite travel styles, interests, and dietary preferences..."
                  rows={2}
                  className="input-field text-xs py-2 resize-none"
                />
              </div>

              {/* Theme Preference */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/60">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Interface Sky Atmosphere</p>
                    <p className="text-[11px] text-slate-400">Toggle between Daylight Azure and Midnight Starry sky</p>
                  </div>
                </div>
                <ThemeToggle showLabel />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary text-xs py-2 px-6 flex items-center gap-1.5 shadow-sm"
                >
                  {isSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : saved ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {saved ? 'Saved Successfully!' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Screen 7 Wireframe Middle Section: Preplanned Trips */}
      <div className="glass-card rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Preplanned Trips
          </h2>
          <span className="text-xs text-slate-500">{preplannedTrips.length} Upcoming & Draft Plans</span>
        </div>

        {isLoadingTrips ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl skeleton" />
            ))}
          </div>
        ) : preplannedTrips.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">No preplanned trips found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {preplannedTrips.map((trip) => (
              <div
                key={trip.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="h-28 rounded-xl overflow-hidden relative mb-3">
                  <img
                    src={trip.cover_url || 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80'}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                    {trip.status}
                  </span>
                </div>

                <div className="space-y-1 mb-3">
                  <h3 className="font-bold text-slate-900 text-sm truncate">{trip.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDateRange(trip.start_date, trip.end_date)}
                  </p>
                  {trip.total_budget && (
                    <p className="text-xs font-bold text-slate-700">
                      Budget: {formatCurrency(Number(trip.total_budget))}
                    </p>
                  )}
                </div>

                <Link
                  href={`/trips/${trip.id}`}
                  className="btn-secondary text-xs py-2 w-full text-center flex items-center justify-center gap-1 font-bold"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" /> View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Screen 7 Wireframe Bottom Section: Previous Trips */}
      <div className="glass-card rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Previous Trips
          </h2>
          <span className="text-xs text-slate-500">{previousTrips.length} Completed & Past Journeys</span>
        </div>

        {isLoadingTrips ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl skeleton" />
            ))}
          </div>
        ) : previousTrips.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">No previous trips recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {previousTrips.map((trip) => (
              <div
                key={trip.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="h-28 rounded-xl overflow-hidden relative mb-3">
                  <img
                    src={trip.cover_url || 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80'}
                    alt=""
                    className="w-full h-full object-cover grayscale-30"
                  />
                  <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-700 text-white">
                    {trip.status}
                  </span>
                </div>

                <div className="space-y-1 mb-3">
                  <h3 className="font-bold text-slate-900 text-sm truncate">{trip.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDateRange(trip.start_date, trip.end_date)}
                  </p>
                </div>

                <Link
                  href={`/trips/${trip.id}`}
                  className="btn-secondary text-xs py-2 w-full text-center flex items-center justify-center gap-1 font-bold"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" /> View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
