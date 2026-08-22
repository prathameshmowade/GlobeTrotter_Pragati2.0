import { createClient } from '@/lib/supabase/server';
import { formatDateRange, formatCurrency, CATEGORY_LABELS } from '@/lib/utils';
import type { Trip, TripStop, StopActivity, City, Activity } from '@/types';
import { Calendar, MapPin, DollarSign, Clock, Star, Globe, Share2, Copy } from 'lucide-react';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: trip } = await supabase
    .from('trips')
    .select('name, description')
    .eq('share_slug', slug)
    .eq('is_public', true)
    .single();

  return {
    title: trip ? `${trip.name} — GlobeTrotter` : 'Shared Trip — GlobeTrotter',
    description: trip?.description || 'Check out this amazing trip itinerary on GlobeTrotter!',
    openGraph: {
      title: trip?.name || 'Shared Trip',
      description: trip?.description || 'Check out this amazing trip itinerary!',
    },
  };
}

export default async function SharedTripPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: trip } = await supabase
    .from('trips')
    .select('*, profile:profiles(full_name)')
    .eq('share_slug', slug)
    .eq('is_public', true)
    .single();

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <Globe className="w-20 h-20 text-gray-300 mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Trip Not Found</h1>
          <p className="text-gray-500 mb-6">This trip may be private or doesn&apos;t exist.</p>
          <a href="/login" className="btn-primary">Go to GlobeTrotter</a>
        </div>
      </div>
    );
  }

  const { data: stops } = await supabase
    .from('trip_stops')
    .select('*, city:cities(*), stop_activities(*, activity:activities(*))')
    .eq('trip_id', trip.id)
    .order('order_index');

  const typedStops = (stops || []) as (TripStop & { city?: City; stop_activities?: (StopActivity & { activity?: Activity })[] })[];
  const totalCost = typedStops.reduce((sum, stop) => {
    const actCost = stop.stop_activities?.reduce((a, sa) => a + Number(sa.estimated_cost || 0), 0) || 0;
    return sum + actCost;
  }, 0);
  const author = (trip.profile as unknown as { full_name: string })?.full_name || 'A Traveler';

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass border-b border-gray-100/50 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 shadow-2xs overflow-hidden">
              <img src="/logo.png" alt="GlobeTrotter" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-slate-900">GlobeTrotter</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/login" className="btn-primary text-sm py-1.5 px-4">
              Copy This Trip
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Hero */}
        <div className="relative h-64 rounded-2xl overflow-hidden">
          <div className={`absolute inset-0 ${trip.cover_url ? '' : 'gradient-primary'}`}>
            {trip.cover_url && (
              <img src={trip.cover_url} alt={trip.name} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <p className="text-sm text-white/70 mb-1">Shared by {author}</p>
            <h1 className="text-3xl font-bold">{trip.name}</h1>
            {trip.description && <p className="text-white/80 mt-1">{trip.description}</p>}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-card rounded-xl p-4 text-center">
            <Calendar className="w-5 h-5 text-blue-500 mx-auto mb-1" />
            <p className="font-bold text-gray-800">{formatDateRange(trip.start_date, trip.end_date)}</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <MapPin className="w-5 h-5 text-purple-500 mx-auto mb-1" />
            <p className="font-bold text-gray-800">{typedStops.length} cities</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <DollarSign className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
            <p className="font-bold text-gray-800">{formatCurrency(totalCost)}</p>
          </div>
        </div>

        {/* Itinerary */}
        <div className="space-y-4">
          {typedStops.map((stop, index) => (
            <div key={stop.id} className="glass-card rounded-xl overflow-hidden">
              <div className="flex items-center gap-4 p-5 bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold">
                  {index + 1}
                </div>
                {stop.city && (
                  <img src={stop.city.image_url} alt="" className="w-12 h-12 rounded-xl object-cover" />
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800">{stop.city?.name || 'Unknown'}</h3>
                  <p className="text-sm text-gray-500">{stop.city?.country} · {formatDateRange(stop.start_date, stop.end_date)}</p>
                </div>
              </div>

              {stop.stop_activities && stop.stop_activities.length > 0 && (
                <div className="p-5 space-y-2">
                  {stop.stop_activities.map((sa) => (
                    <div key={sa.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                      <img src={sa.activity?.image_url || ''} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{sa.activity?.name}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{CATEGORY_LABELS[sa.activity?.category || '']}</span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {sa.activity?.duration_hours}h</span>
                          {sa.activity?.rating && (
                            <>
                              <span>·</span>
                              <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400" /> {sa.activity.rating}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-700">{formatCurrency(Number(sa.estimated_cost))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Share buttons */}
        <div className="glass-card rounded-xl p-6 text-center">
          <h3 className="font-semibold text-gray-800 mb-4">Share this Trip</h3>
          <div className="flex items-center justify-center gap-3">
            <a
              href={`https://twitter.com/intent/tweet?text=Check out my trip: ${trip.name}&url=${encodeURIComponent(`https://globetrotter.vercel.app/share/${slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm"
            >
              🐦 Twitter
            </a>
            <a
              href={`https://wa.me/?text=Check out my trip: ${trip.name} ${encodeURIComponent(`https://globetrotter.vercel.app/share/${slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm"
            >
              💬 WhatsApp
            </a>
            <button className="btn-secondary text-sm flex items-center gap-1">
              <Copy className="w-4 h-4" /> Copy Link
            </button>
          </div>
          <div className="mt-6">
            <a href="/signup" className="btn-primary inline-flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Create Your Own Trip on GlobeTrotter
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
