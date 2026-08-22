'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Trip } from '@/types';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Calendar as CalendarIcon,
  MapPin,
  Clock,
} from 'lucide-react';
import Link from 'next/link';

export default function CalendarPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date('2026-09-01'));
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('trips')
        .select('*')
        .order('start_date');
      if (data) setTrips(data as Trip[]);
    };
    fetch();
  }, []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const getTripsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return trips.filter((t) => {
      if (filterStatus !== 'all' && t.status !== filterStatus) return false;
      if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return dateStr >= t.start_date && dateStr <= t.end_date;
    });
  };

  const tripGradients = [
    'from-blue-600 to-indigo-600',
    'from-purple-600 to-pink-600',
    'from-emerald-600 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-cyan-600 to-blue-600',
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Screen 11 Wireframe Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-blue-600" />
            Calendar View (Screen 11)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualize your scheduled itineraries and travel spans on a high-level monthly calendar.
          </p>
        </div>

        <Link
          href="/trips/new"
          className="btn-primary text-xs py-2 px-4 shadow-sm"
        >
          + Plan a Trip
        </Link>
      </div>

      {/* Screen 11 Wireframe Controls: Search bar .... [Group by] [Filter] [Sort by...] */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search bar ...."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10 text-sm py-2"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field w-auto text-xs py-2 px-3 bg-white"
        >
          <option value="all">All Trips</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>

        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Group by
        </button>

        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" /> Sort by...
        </button>
      </div>

      {/* Screen 11 Wireframe: Monthly Calendar Grid */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
        {/* Month Navigation Bar: < January 2024 > */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <button
            onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {monthName}
            </h2>
            <p className="text-xs text-slate-400 font-medium">Multi-City Itinerary Schedule</p>
          </div>

          <button
            onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 7-Column Weekday Headers matching wireframe */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-extrabold text-slate-400 uppercase tracking-wider">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Days Matrix */}
        <div className="grid grid-cols-7 gap-2">
          {/* Leading empty days */}
          {[...Array(firstDay)].map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[90px] rounded-xl bg-slate-50/40 border border-slate-100/50" />
          ))}

          {/* Actual Month Days */}
          {[...Array(daysInMonth)].map((_, i) => {
            const day = i + 1;
            const dayTrips = getTripsForDay(day);
            const isToday =
              new Date().toDateString() === new Date(year, month, day).toDateString();

            return (
              <div
                key={day}
                className={`min-h-[90px] p-2 rounded-xl border transition-all flex flex-col justify-between ${
                  dayTrips.length > 0
                    ? 'bg-blue-50/50 border-blue-200 shadow-2xs'
                    : 'bg-white border-slate-200/80 hover:bg-slate-50'
                } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? 'w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center'
                        : 'text-slate-700'
                    }`}
                  >
                    {day}
                  </span>
                  {dayTrips.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                  )}
                </div>

                {/* Trip Banner Spans */}
                <div className="space-y-1 mt-1">
                  {dayTrips.map((t, tIdx) => (
                    <Link
                      key={t.id}
                      href={`/trips/${t.id}`}
                      className={`block text-[10px] font-bold text-white px-1.5 py-0.5 rounded-md bg-gradient-to-r ${
                        tripGradients[tIdx % tripGradients.length]
                      } truncate shadow-2xs hover:opacity-90`}
                      title={`${t.name} (${t.status})`}
                    >
                      {t.name.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500">Scheduled Trips:</span>
          {trips.slice(0, 4).map((t, idx) => (
            <Link
              key={t.id}
              href={`/trips/${t.id}`}
              className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-blue-600"
            >
              <div className={`w-3 h-3 rounded-sm bg-gradient-to-r ${tripGradients[idx % tripGradients.length]}`} />
              <span className="font-semibold truncate max-w-[140px]">{t.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
