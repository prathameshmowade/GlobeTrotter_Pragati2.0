'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { REGIONS, CATEGORY_LABELS, formatCurrency } from '@/lib/utils';
import type { City, Activity, Trip } from '@/types';
import Link from 'next/link';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Globe,
  TrendingUp,
  DollarSign,
  MapPin,
  Clock,
  Star,
  Plus,
  Compass,
  Check,
} from 'lucide-react';

export default function ExplorePage() {
  const [cities, setCities] = useState<City[]>([]);
  const [activities, setActivities] = useState<(Activity & { city?: City })[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeMode, setActiveMode] = useState<'cities' | 'activities'>('cities');
  const [isLoading, setIsLoading] = useState(true);
  
  // Wireframe Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'name' | 'cost'>('popularity');
  const [groupBy, setGroupBy] = useState<'none' | 'region' | 'country' | 'category'>('none');
  const [addedActivityId, setAddedActivityId] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const [citiesRes, activitiesRes, tripsRes] = await Promise.all([
        supabase.from('cities').select('*').order('popularity', { ascending: false }),
        supabase.from('activities').select('*, city:cities(*)').order('rating', { ascending: false }),
        supabase.from('trips').select('*'),
      ]);

      if (citiesRes.data) setCities(citiesRes.data as City[]);
      if (activitiesRes.data) setActivities(activitiesRes.data as typeof activities);
      if (tripsRes.data) setTrips(tripsRes.data as Trip[]);
      setIsLoading(false);
    };
    fetch();
  }, []);

  const handleQuickAddActivity = async (activity: Activity) => {
    if (!trips.length) return;
    const targetTrip = trips[0];
    const supabase = createClient();
    
    // Find or create stop
    const { data: stops } = await supabase
      .from('trip_stops')
      .select('*')
      .eq('trip_id', targetTrip.id);
    
    let targetStopId = stops?.[0]?.id;
    if (!targetStopId) {
      const { data: newStop } = await supabase
        .from('trip_stops')
        .insert({
          trip_id: targetTrip.id,
          city_id: activity.city_id,
          start_date: targetTrip.start_date,
          end_date: targetTrip.end_date,
          order_index: 0,
        })
        .select()
        .single();
      targetStopId = newStop?.id;
    }

    if (targetStopId) {
      await supabase.from('stop_activities').insert({
        stop_id: targetStopId,
        activity_id: activity.id,
        date: targetTrip.start_date,
        estimated_cost: activity.avg_cost,
        order_index: 0,
      });
      setAddedActivityId(activity.id);
      setTimeout(() => setAddedActivityId(null), 2500);
    }
  };

  // Filter Cities
  let filteredCities = cities.filter((c) => {
    if (filterRegion !== 'all' && c.region !== filterRegion) return false;
    if (searchQuery) {
      return (
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  filteredCities.sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'cost') return a.cost_index - b.cost_index;
    return b.popularity - a.popularity;
  });

  // Filter Activities
  let filteredActivities = activities.filter((a) => {
    if (filterCategory !== 'all' && a.category !== filterCategory) return false;
    if (searchQuery) {
      return (
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.city?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  filteredActivities.sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'cost') return a.avg_cost - b.avg_cost;
    return b.rating - a.rating;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Screen 8 Wireframe Header & Search Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Compass className="w-6 h-6 text-blue-600" />
            Activity Search / City Search Page
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Discover destinations and curated experiences to add directly to your itineraries.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex rounded-xl bg-slate-200/80 p-1">
          <button
            onClick={() => setActiveMode('cities')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'cities'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cities ({filteredCities.length})
          </button>
          <button
            onClick={() => setActiveMode('activities')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'activities'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Activities ({filteredActivities.length})
          </button>
        </div>
      </div>

      {/* Screen 8 Wireframe Controls: Search bar .... [Group by] [Filter] [Sort by...] */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={activeMode === 'cities' ? 'Search cities, countries, places...' : 'Paragliding, Museum, Food Tour...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10 text-sm py-2"
          />
        </div>

        {activeMode === 'cities' ? (
          <select
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
            className="input-field w-auto text-xs py-2 px-3 bg-white"
          >
            <option value="all">All Regions</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        ) : (
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field w-auto text-xs py-2 px-3 bg-white"
          >
            <option value="all">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        )}

        <button
          onClick={() =>
            setGroupBy(
              groupBy === 'none'
                ? 'region'
                : groupBy === 'region'
                ? 'country'
                : 'none'
            )
          }
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Group by: {groupBy}
        </button>

        <button
          onClick={() =>
            setSortBy(
              sortBy === 'popularity'
                ? 'name'
                : sortBy === 'name'
                ? 'cost'
                : 'popularity'
            )
          }
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" /> Sort by: {sortBy}
        </button>
      </div>

      {/* Screen 8 Wireframe: Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight">Results</h2>
          <span className="text-xs text-slate-500">
            Showing {activeMode === 'cities' ? filteredCities.length : filteredActivities.length} available options
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl skeleton" />
            ))}
          </div>
        ) : activeMode === 'cities' ? (
          /* Cities List matching Wireframe "Option and its details" */
          <div className="space-y-3">
            {filteredCities.map((city) => (
              <div
                key={city.id}
                className="glass-card rounded-2xl p-4.5 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-blue-300 transition-all group shadow-xs"
              >
                {/* Image */}
                <div className="w-full sm:w-28 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 relative">
                  <img
                    src={city.image_url}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 right-2 sm:hidden px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                    {'$'.repeat(city.cost_index)}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                      {city.name}
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">· {city.country}</span>
                    <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {city.region}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {city.description}
                  </p>

                  <div className="flex items-center gap-4 mt-2.5 text-xs text-slate-500">
                    <span className="hidden sm:inline-flex items-center gap-1 font-bold text-slate-700">
                      Cost: <span className="text-emerald-600">{'$'.repeat(city.cost_index)}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                      {city.popularity}% Popularity
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0">
                  <Link
                    href={`/explore/${city.id}`}
                    className="btn-secondary text-xs py-1.5 px-4 w-full sm:w-auto text-center"
                  >
                    View City
                  </Link>
                  <Link
                    href={`/trips/new?place=${city.id}`}
                    className="btn-primary text-xs py-1.5 px-4 w-full sm:w-auto text-center"
                  >
                    Plan Trip Here
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Activities List matching Wireframe "Option and its details" */
          <div className="space-y-3">
            {filteredActivities.map((act) => (
              <div
                key={act.id}
                className="glass-card rounded-2xl p-4.5 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-blue-300 transition-all group shadow-xs"
              >
                {/* Image */}
                <div className="w-full sm:w-28 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 relative">
                  <img
                    src={act.image_url}
                    alt={act.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
                    {formatCurrency(act.avg_cost)}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                      {act.name}
                    </h3>
                    {act.city && (
                      <span className="text-xs text-blue-600 font-semibold flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" /> {act.city.name}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {act.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[11px]">
                      {CATEGORY_LABELS[act.category] || act.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {act.duration_hours} hrs
                    </span>
                    <span className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {act.rating}
                    </span>
                  </div>
                </div>

                {/* Quick Add Action */}
                <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-slate-400">Est. Cost</p>
                    <p className="text-base font-black text-slate-900">{formatCurrency(act.avg_cost)}</p>
                  </div>
                  <button
                    onClick={() => handleQuickAddActivity(act)}
                    className={`btn-primary text-xs py-2 px-4 w-full sm:w-auto flex items-center justify-center gap-1.5 transition-all ${
                      addedActivityId === act.id ? 'bg-emerald-600!' : ''
                    }`}
                  >
                    {addedActivityId === act.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Added to Trip!
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" /> Add to Trip
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
