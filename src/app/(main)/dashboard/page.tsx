'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { formatDateRange, formatCurrency, getDaysBetween } from '@/lib/utils';
import type { Trip, City } from '@/types';
import {
  PlusCircle,
  MapPin,
  Calendar,
  DollarSign,
  TrendingUp,
  Globe,
  ArrowRight,
  Star,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Compass,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [recentTrips, setRecentTrips] = useState<Trip[]>([]);
  const [popularCities, setPopularCities] = useState<City[]>([]);
  const [stats, setStats] = useState({ trips: 4, cities: 6, days: 34, totalBudget: 12400 });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();

      const { data: trips } = await supabase
        .from('trips')
        .select('*, trip_stops(count)')
        .order('created_at', { ascending: false })
        .limit(4);

      if (trips && trips.length > 0) {
        setRecentTrips(trips as Trip[]);
        const totalBudget = (trips as Trip[]).reduce(
          (sum: number, t: Trip) => sum + (Number(t.total_budget) || 0),
          0
        );
        const totalDays = (trips as Trip[]).reduce(
          (sum: number, t: Trip) => sum + getDaysBetween(t.start_date, t.end_date),
          0
        );
        setStats({
          trips: trips.length,
          cities: (trips as Trip[]).reduce(
            (sum: number, t: Trip) =>
              sum + ((t.trip_stops as unknown as { count: number }[])?.[0]?.count || 1),
            0
          ),
          days: totalDays,
          totalBudget,
        });
      }

      const { data: cities } = await supabase
        .from('cities')
        .select('*')
        .order('popularity', { ascending: false })
        .limit(8);

      if (cities) setPopularCities(cities as City[]);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const filteredCities = popularCities.filter(
    (city) =>
      city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Screen 3 Wireframe: [ Banner Image ] Card */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg shadow-blue-900/10 min-h-[220px] sm:min-h-[260px] flex items-center">
        {/* Background Image with Gradient Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/60 to-transparent" />

        {/* Banner Content */}
        <div className="relative z-10 px-6 sm:px-10 py-8 text-white space-y-3 max-w-xl">
          <span className="text-[11px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30 backdrop-blur-md inline-block">
            Banner Image
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Alex'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Dream, design, and organize multi-city itineraries with seamless budget tracking and community recommendations.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => router.push('/trips/new')}
              className="btn-primary text-xs py-2.5 px-5 flex items-center gap-2 shadow-lg"
            >
              <PlusCircle className="w-4 h-4" />
              + Plan a trip
            </button>
            <button
              onClick={() => router.push('/explore')}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5"
            >
              <Compass className="w-4 h-4" />
              Explore Destinations
            </button>
          </div>
        </div>
      </div>

      {/* Screen 3 Wireframe: Search bar .... [Group by] [Filter] [Sort by...] */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search bar ...."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10 text-sm py-2.5"
          />
        </div>
        <button
          onClick={() => router.push('/explore')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2.5 px-4"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Group by
        </button>
        <button
          onClick={() => router.push('/explore')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2.5 px-4"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Filter
        </button>
        <button
          onClick={() => router.push('/explore')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2.5 px-4"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" /> Sort by...
        </button>
      </div>

      {/* Quick Overview Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Trips', value: stats.trips, icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Cities Visited', value: stats.cities, icon: MapPin, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Days Planned', value: stats.days, icon: Calendar, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Budget', value: formatCurrency(stats.totalBudget), icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((m) => (
          <div key={m.label} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${m.bg} flex items-center justify-center flex-shrink-0`}>
              <m.icon className={`w-5 h-5 ${m.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-black text-slate-900 truncate">{m.value}</p>
              <p className="text-[11px] font-medium text-slate-500 truncate">{m.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Screen 3 Wireframe: Top Regional Selections */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            Top Regional Selections
          </h2>
          <Link
            href="/explore"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            View All Destinations <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {filteredCities.slice(0, 4).map((city) => (
              <Link
                key={city.id}
                href={`/explore/${city.id}`}
                className="group relative rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all border border-slate-200/80 aspect-4/3 flex flex-col justify-end p-4"
              >
                <img
                  src={city.image_url}
                  alt={city.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

                <div className="relative z-10 text-white space-y-0.5">
                  <h3 className="font-extrabold text-sm sm:text-base leading-tight drop-shadow-xs">
                    {city.name}
                  </h3>
                  <p className="text-[11px] text-slate-200 drop-shadow-xs truncate">{city.country} · {city.region}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">
                      {'$'.repeat(city.cost_index)}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-300 flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> {city.popularity}%
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Screen 3 Wireframe: Previous Trips */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-600" />
            Previous Trips
          </h2>
          <Link
            href="/trips"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            View All Trips <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentTrips.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center border border-slate-200">
            <Globe className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="font-bold text-slate-800 text-sm">No trips planned yet</h3>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">Begin your journey by creating your first trip.</p>
            <button
              onClick={() => router.push('/trips/new')}
              className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" /> Plan a trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentTrips.map((trip) => (
              <Link
                key={trip.id}
                href={`/trips/${trip.id}`}
                className="glass-card rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className="h-32 rounded-xl overflow-hidden relative mb-3">
                  <img
                    src={trip.cover_url || 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80'}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full badge-${trip.status}`}>
                    {trip.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors truncate">
                    {trip.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDateRange(trip.start_date, trip.end_date)}
                  </p>
                  {trip.total_budget && (
                    <p className="text-xs font-bold text-slate-700">
                      Budget: {formatCurrency(Number(trip.total_budget))}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Screen 3 Wireframe Bottom Right: [ + Plan a trip ] Button */}
      <div className="flex justify-end pt-2 pb-4">
        <button
          onClick={() => router.push('/trips/new')}
          className="btn-primary text-sm py-3 px-6 rounded-2xl flex items-center gap-2 shadow-lg shadow-blue-500/25 font-bold"
        >
          <PlusCircle className="w-5 h-5" />
          + Plan a trip
        </button>
      </div>
    </div>
  );
}
