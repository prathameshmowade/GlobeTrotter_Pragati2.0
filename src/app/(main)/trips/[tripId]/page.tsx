'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatDateRange, formatCurrency, getDaysBetween } from '@/lib/utils';
import type { Trip, TripStop, City } from '@/types';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  DollarSign,
  Share2,
  Edit,
  Route,
  BarChart3,
  Clock,
  Globe,
  Copy,
  Check,
} from 'lucide-react';

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [stops, setStops] = useState<(TripStop & { city: City })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      const supabase = createClient();
      
      const { data: tripData } = await supabase
        .from('trips')
        .select('*')
        .eq('id', tripId)
        .single();

      if (tripData) {
        setTrip(tripData as Trip);

        const { data: stopsData } = await supabase
          .from('trip_stops')
          .select('*, city:cities(*)')
          .eq('trip_id', tripId)
          .order('order_index');

        if (stopsData) setStops(stopsData as (TripStop & { city: City })[]);
      }
      setIsLoading(false);
    };

    fetchTrip();
  }, [tripId]);

  const handleShare = async () => {
    if (!trip) return;
    const supabase = createClient();
    
    if (!trip.is_public) {
      await supabase.from('trips').update({ is_public: true }).eq('id', tripId);
      setTrip({ ...trip, is_public: true });
    }

    const url = `${window.location.origin}/share/${trip.share_slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="skeleton h-48 rounded-xl" />
        <div className="skeleton h-24 rounded-xl" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="text-center py-20">
        <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Trip not found</h2>
        <button onClick={() => router.push('/trips')} className="btn-primary mt-4">
          Go to My Trips
        </button>
      </div>
    );
  }

  const days = getDaysBetween(trip.start_date, trip.end_date);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/trips')} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <h1 className="text-2xl font-bold text-gray-800 flex-1">{trip.name}</h1>
        <span className={`text-xs font-medium px-3 py-1.5 rounded-full badge-${trip.status}`}>
          {trip.status}
        </span>
      </div>

      {/* Cover & Summary */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="h-48 relative">
          <div className={`absolute inset-0 ${trip.cover_url ? '' : 'gradient-primary'}`}>
            {trip.cover_url && (
              <img src={trip.cover_url} alt={trip.name} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h2 className="text-2xl font-bold">{trip.name}</h2>
            {trip.description && <p className="text-white/80 mt-1">{trip.description}</p>}
          </div>
        </div>
        
        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-blue-500" />
            <span>{formatDateRange(trip.start_date, trip.end_date)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4 text-purple-500" />
            <span>{days} days</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 text-emerald-500" />
            <span>{stops.length} cities</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <DollarSign className="w-4 h-4 text-amber-500" />
            <span>{trip.total_budget ? formatCurrency(Number(trip.total_budget)) : 'Not set'}</span>
          </div>
        </div>
      </div>

      {/* Action Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Link
          href={`/trips/${tripId}/itinerary`}
          className="glass-card rounded-xl p-4 text-center hover:shadow-lg transition-all group"
        >
          <Route className="w-6 h-6 text-blue-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <span className="text-sm font-medium text-gray-700">Itinerary</span>
        </Link>
        <Link
          href={`/trips/${tripId}/budget`}
          className="glass-card rounded-xl p-4 text-center hover:shadow-lg transition-all group"
        >
          <BarChart3 className="w-6 h-6 text-emerald-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <span className="text-sm font-medium text-gray-700">Budget</span>
        </Link>
        <Link
          href={`/trips/${tripId}/timeline`}
          className="glass-card rounded-xl p-4 text-center hover:shadow-lg transition-all group"
        >
          <Calendar className="w-6 h-6 text-purple-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <span className="text-sm font-medium text-gray-700">Timeline</span>
        </Link>
        <button
          onClick={handleShare}
          className="glass-card rounded-xl p-4 text-center hover:shadow-lg transition-all group"
        >
          {copied ? (
            <Check className="w-6 h-6 text-green-500 mx-auto mb-2" />
          ) : (
            <Share2 className="w-6 h-6 text-pink-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          )}
          <span className="text-sm font-medium text-gray-700">
            {copied ? 'Copied!' : 'Share'}
          </span>
        </button>
      </div>

      {/* Stops Preview */}
      {stops.length > 0 && (
        <div className="glass-card rounded-xl p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Trip Stops</h3>
          <div className="space-y-3">
            {stops.map((stop, i) => (
              <div key={stop.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {i + 1}
                </div>
                <img src={stop.city?.image_url} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{stop.city?.name}</p>
                  <p className="text-sm text-gray-500">{stop.city?.country} · {formatDateRange(stop.start_date, stop.end_date)}</p>
                </div>
                {stop.budget && (
                  <span className="text-sm font-medium text-gray-600">{formatCurrency(Number(stop.budget))}</span>
                )}
              </div>
            ))}
          </div>
          <Link
            href={`/trips/${tripId}/itinerary`}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
          >
            <Edit className="w-4 h-4" /> Edit Itinerary
          </Link>
        </div>
      )}
    </div>
  );
}
