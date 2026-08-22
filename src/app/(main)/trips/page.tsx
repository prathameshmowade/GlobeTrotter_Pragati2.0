'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatDateRange, formatCurrency, getTripStatus } from '@/lib/utils';
import type { Trip } from '@/types';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  PlusCircle,
  Calendar,
  MapPin,
  DollarSign,
  Eye,
  Pencil,
  Trash2,
  Globe,
  Loader2,
  Map as MapIcon,
} from 'lucide-react';

export default function MyTripsPage() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Wireframe Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('trips')
      .select('*, trip_stops(count)')
      .order('created_at', { ascending: false });

    if (data) setTrips(data as Trip[]);
    setIsLoading(false);
  };

  const handleDelete = async (tripId: string) => {
    setDeleteId(tripId);
    const supabase = createClient();
    await supabase.from('trips').delete().eq('id', tripId);
    setTrips(trips.filter((t) => t.id !== tripId));
    setDeleteId(null);
  };

  // Filter & sort
  const filtered = trips
    .filter((t) => {
      if (filterStatus !== 'all' && t.status !== filterStatus) return false;
      if (searchQuery) {
        return (
          t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.description || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'budget') return (Number(b.total_budget) || 0) - (Number(a.total_budget) || 0);
      return new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
    });

  const groupedTrips = {
    ongoing: filtered.filter((t) => getTripStatus(t.start_date, t.end_date) === 'ongoing'),
    upcoming: filtered.filter((t) => getTripStatus(t.start_date, t.end_date) === 'upcoming' || t.status === 'draft'),
    completed: filtered.filter((t) => getTripStatus(t.start_date, t.end_date) === 'completed'),
  };

  // Screen 6 Wireframe Section Component
  const TripSection = ({ title, trips: sectionTrips }: { title: string; trips: Trip[] }) => {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h2>
          <span className="text-xs text-slate-400 font-medium">{sectionTrips.length} Trips</span>
        </div>

        {sectionTrips.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-100/60 border border-dashed border-slate-200 text-center text-xs text-slate-400">
            No {title.toLowerCase()} trips recorded.
          </div>
        ) : (
          <div className="space-y-3">
            {sectionTrips.map((trip) => {
              const stopsCount = (trip.trip_stops as unknown as { count: number }[])?.[0]?.count || 1;
              return (
                <div
                  key={trip.id}
                  className="glass-card rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center gap-4 group"
                >
                  {/* Left Thumbnail Cover */}
                  <div className="w-full sm:w-28 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 relative">
                    <img
                      src={trip.cover_url || 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80'}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full badge-${trip.status}`}>
                      {trip.status}
                    </span>
                  </div>

                  {/* Middle: Short Over View of the Trip */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-base group-hover:text-blue-600 transition-colors truncate">
                        {trip.name}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {trip.description || 'Short Over View of the Trip — multi-city adventure with structured stops, timeline itineraries, and budget tracking.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        {formatDateRange(trip.start_date, trip.end_date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-purple-600" />
                        {stopsCount} {stopsCount === 1 ? 'Destination' : 'Destinations'}
                      </span>
                      {trip.total_budget && (
                        <span className="flex items-center gap-1 font-bold text-emerald-700">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                          Budget: {formatCurrency(Number(trip.total_budget))}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/trips/${trip.id}`}
                        className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        title="View Trip"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/trips/${trip.id}/itinerary`}
                        className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                        title="Edit Itinerary"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(trip.id)}
                        disabled={deleteId === trip.id}
                        className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-50"
                        title="Delete Trip"
                      >
                        {deleteId === trip.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <Link
                      href={`/trips/${trip.id}/budget`}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-700 underline"
                    >
                      Budget Breakdown →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Screen 6 Wireframe Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MapIcon className="w-6 h-6 text-blue-600" />
            User Trip Listing (Screen 6)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Organized journeys grouped by ongoing, upcoming, and completed travel status.
          </p>
        </div>

        <button
          onClick={() => router.push('/trips/new')}
          className="btn-primary text-xs py-2.5 px-4 flex items-center gap-1.5 shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> + Plan a Trip
        </button>
      </div>

      {/* Screen 6 Wireframe Controls: Search bar .... [Group by] [Filter] [Sort by...] */}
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
          <option value="all">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>

        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Group by: Status
        </button>

        <button
          onClick={() => setSortBy(sortBy === 'date' ? 'name' : sortBy === 'name' ? 'budget' : 'date')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" /> Sort by: {sortBy}
        </button>
      </div>

      {/* Screen 6 Wireframe Sections: Ongoing, Up-coming, Completed */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl skeleton" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-200">
          <Globe className="w-14 h-14 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800">No trips matching your query</h3>
          <p className="text-xs text-slate-400 mt-1 mb-4">Start creating your dream multi-city journey now!</p>
          <button
            onClick={() => router.push('/trips/new')}
            className="btn-primary text-xs py-2 px-5 inline-flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" /> Plan a Trip
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <TripSection title="Ongoing" trips={groupedTrips.ongoing} />
          <TripSection title="Up-coming" trips={groupedTrips.upcoming} />
          <TripSection title="Completed" trips={groupedTrips.completed} />
        </div>
      )}
    </div>
  );
}
