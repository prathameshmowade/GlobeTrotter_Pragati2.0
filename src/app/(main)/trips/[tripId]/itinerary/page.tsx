'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatDateRange, formatCurrency, CATEGORY_LABELS } from '@/lib/utils';
import type { Trip, TripStop, StopActivity, City, Activity } from '@/types';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  GripVertical,
  Search,
  MapPin,
  Clock,
  Loader2,
  ChevronDown,
  ChevronUp,
  X,
  Star,
  Eye,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';

export default function ItineraryBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [stops, setStops] = useState<(TripStop & { city?: City; stop_activities?: (StopActivity & { activity?: Activity })[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedStops, setExpandedStops] = useState<Set<string>>(new Set());
  
  // Add Section / Stop Modal
  const [showAddStop, setShowAddStop] = useState(false);
  const [cities, setCities] = useState<City[]>([]);
  const [citySearch, setCitySearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [stopStartDate, setStopStartDate] = useState('');
  const [stopEndDate, setStopEndDate] = useState('');
  const [stopBudget, setStopBudget] = useState('1000');
  const [stopNotes, setStopNotes] = useState('');
  const [addingStop, setAddingStop] = useState(false);

  // Add Activity Modal
  const [showAddActivity, setShowAddActivity] = useState<string | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activitySearch, setActivitySearch] = useState('');
  const [addingActivity, setAddingActivity] = useState(false);

  const fetchData = useCallback(async () => {
    const supabase = createClient();

    const { data: tripData } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single();

    if (tripData) {
      setTrip(tripData as Trip);
      setStopStartDate(tripData.start_date);
      setStopEndDate(tripData.end_date);
    }

    const { data: stopsData } = await supabase
      .from('trip_stops')
      .select('*, city:cities(*), stop_activities(*, activity:activities(*))')
      .eq('trip_id', tripId)
      .order('order_index');

    if (stopsData) {
      setStops(stopsData as typeof stops);
      setExpandedStops(new Set((stopsData as any[]).map((s: any) => s.id)));
    }

    const { data: citiesData } = await supabase
      .from('cities')
      .select('*')
      .order('popularity', { ascending: false });

    if (citiesData) setCities(citiesData as City[]);
    setIsLoading(false);
  }, [tripId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddStop = async () => {
    if (!selectedCity || !stopStartDate || !stopEndDate) return;
    setAddingStop(true);

    const supabase = createClient();
    await supabase.from('trip_stops').insert({
      trip_id: tripId,
      city_id: selectedCity.id,
      start_date: stopStartDate,
      end_date: stopEndDate,
      order_index: stops.length,
      budget: stopBudget ? parseFloat(stopBudget) : 1000,
      notes: stopNotes || 'Travel segment and hotel accommodations',
    });

    setShowAddStop(false);
    setSelectedCity(null);
    setCitySearch('');
    setStopBudget('1000');
    setStopNotes('');
    setAddingStop(false);
    await fetchData();
  };

  const handleRemoveStop = async (stopId: string) => {
    const supabase = createClient();
    await supabase.from('trip_stops').delete().eq('id', stopId);
    setStops(stops.filter((s) => s.id !== stopId));
  };

  const handleAddActivity = async (stopId: string, activity: Activity) => {
    setAddingActivity(true);
    const supabase = createClient();
    const stop = stops.find((s) => s.id === stopId);

    await supabase.from('stop_activities').insert({
      stop_id: stopId,
      activity_id: activity.id,
      date: stop?.start_date || '',
      estimated_cost: activity.avg_cost,
      order_index: stop?.stop_activities?.length || 0,
    });

    setShowAddActivity(null);
    setActivitySearch('');
    setAddingActivity(false);
    await fetchData();
  };

  const handleRemoveActivity = async (activityId: string) => {
    const supabase = createClient();
    await supabase.from('stop_activities').delete().eq('id', activityId);
    await fetchData();
  };

  const fetchActivitiesForCity = async (cityId: string) => {
    const supabase = createClient();
    const { data } = await supabase.from('activities').select('*').eq('city_id', cityId);
    if (data) setActivities(data as Activity[]);
  };

  const toggleExpand = (stopId: string) => {
    const newExpanded = new Set(expandedStops);
    if (newExpanded.has(stopId)) newExpanded.delete(stopId);
    else newExpanded.add(stopId);
    setExpandedStops(newExpanded);
  };

  const totalBudget = stops.reduce((sum, stop) => {
    const actCost = stop.stop_activities?.reduce((a, sa) => a + Number(sa.estimated_cost || 0), 0) || 0;
    return sum + actCost + (Number(stop.budget) || 0);
  }, 0);

  const filteredCities = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(citySearch.toLowerCase()) ||
      c.country.toLowerCase().includes(citySearch.toLowerCase())
  );

  const filteredActivities = activities.filter(
    (a) =>
      a.name.toLowerCase().includes(activitySearch.toLowerCase()) ||
      a.category.toLowerCase().includes(activitySearch.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton h-36 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push(`/trips/${tripId}`)}
            className="p-2 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Build Itenary (Screen 5)</h1>
            <p className="text-xs text-slate-500">{trip?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/trips/${tripId}/budget`}
            className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5 text-blue-600" /> View Budget Screen
          </Link>
          <div className="text-right pl-3 border-l border-slate-200 hidden sm:block">
            <p className="text-[11px] text-slate-400 font-bold uppercase">Total Budget</p>
            <p className="text-base font-black text-slate-900">{formatCurrency(totalBudget)}</p>
          </div>
        </div>
      </div>

      {/* Screen 5 Wireframe: Sequential Section Cards */}
      <div className="space-y-4">
        {stops.map((stop, index) => (
          <div
            key={stop.id}
            className="glass-card rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs"
          >
            {/* Wireframe Section Header */}
            <div className="p-5 sm:p-6 bg-white space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Section {index + 1}: {stop.city?.name || 'Travel Segment'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {stop.notes ||
                      'All the necessary information about this section. This can be anything like travel section, hotel or any other activity.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleExpand(stop.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex-shrink-0"
                  aria-label="Toggle section"
                >
                  {expandedStops.has(stop.id) ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Wireframe Section Pills: [ Date Range: xxx to yyy ] [ Budget of this section ] */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs font-bold text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Date Range: {formatDateRange(stop.start_date, stop.end_date)}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  <span>
                    Budget of this section:{' '}
                    {formatCurrency(
                      (stop.stop_activities?.reduce((a, sa) => a + Number(sa.estimated_cost || 0), 0) || 0) +
                        (Number(stop.budget) || 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Expanded Activity List within Section */}
            {expandedStops.has(stop.id) && (
              <div className="px-5 sm:px-6 pb-5 pt-2 bg-slate-50/50 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between pt-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Activities in Section {index + 1}
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddActivity(stop.id);
                      if (stop.city_id) fetchActivitiesForCity(stop.city_id);
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Activity
                  </button>
                </div>

                {stop.stop_activities && stop.stop_activities.length > 0 ? (
                  <div className="space-y-2">
                    {stop.stop_activities.map((sa) => (
                      <div
                        key={sa.id}
                        className="p-3 rounded-xl bg-white border border-slate-200/80 flex items-center gap-3 shadow-2xs group"
                      >
                        {sa.activity?.image_url && (
                          <img
                            src={sa.activity.image_url}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {sa.activity?.name}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span>{CATEGORY_LABELS[sa.activity?.category || ''] || sa.activity?.category}</span>
                            <span>·</span>
                            <span>{sa.activity?.duration_hours} hrs</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-700">
                          {formatCurrency(Number(sa.estimated_cost))}
                        </span>
                        <button
                          onClick={() => handleRemoveActivity(sa.id)}
                          className="p-1 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-3">
                    No physical activities assigned to this section yet.
                  </p>
                )}

                {/* Inline Activity Search Box */}
                {showAddActivity === stop.id && (
                  <div className="p-4 rounded-xl bg-white border border-blue-200 shadow-sm space-y-3 animate-scale-in">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800">Add Experience to {stop.city?.name}</h4>
                      <button
                        onClick={() => setShowAddActivity(null)}
                        className="p-1 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={activitySearch}
                        onChange={(e) => setActivitySearch(e.target.value)}
                        placeholder="Search activities..."
                        className="input-field !pl-9 text-xs py-1.5"
                      />
                    </div>

                    <div className="max-h-40 overflow-y-auto space-y-1">
                      {filteredActivities.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-2">No matching activities found.</p>
                      ) : (
                        filteredActivities.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => handleAddActivity(stop.id, act)}
                            disabled={addingActivity}
                            className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-blue-50 text-left text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <img src={act.image_url} alt="" className="w-7 h-7 rounded object-cover" />
                              <span className="font-semibold text-slate-800">{act.name}</span>
                            </div>
                            <span className="font-bold text-emerald-600">{formatCurrency(act.avg_cost)}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Delete Section */}
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => handleRemoveStop(stop.id)}
                    className="text-[11px] font-semibold text-red-500 hover:text-red-700 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Remove Section
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Screen 5 Wireframe: + Add another Section Button */}
      <button
        type="button"
        onClick={() => setShowAddStop(true)}
        className="w-full py-4 px-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 bg-white/60 hover:bg-blue-50/50 text-slate-600 hover:text-blue-700 font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-2xs"
      >
        <Plus className="w-5 h-5 text-blue-600" />
        + Add another Section
      </button>

      {/* Add Section Modal */}
      {showAddStop && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddStop(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-100 space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add New Itinerary Section</h3>
              <button onClick={() => setShowAddStop(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* City Search */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Select City / Place</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Search city (e.g. Rome, Tokyo, Paris)..."
                  className="input-field !pl-9 text-xs py-2"
                />
              </div>

              {citySearch && !selectedCity && (
                <div className="mt-1 max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 space-y-1 shadow-md">
                  {filteredCities.slice(0, 5).map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCitySearch(city.name);
                      }}
                      className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-blue-50 text-left text-xs"
                    >
                      <img src={city.image_url} alt="" className="w-6 h-6 rounded object-cover" />
                      <span className="font-bold text-slate-800">{city.name}</span>
                      <span className="text-slate-400">· {city.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Start Date</label>
                <input
                  type="date"
                  value={stopStartDate}
                  onChange={(e) => setStopStartDate(e.target.value)}
                  className="input-field text-xs py-2"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">End Date</label>
                <input
                  type="date"
                  value={stopEndDate}
                  min={stopStartDate}
                  onChange={(e) => setStopEndDate(e.target.value)}
                  className="input-field text-xs py-2"
                />
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Section Budget ($)</label>
              <input
                type="number"
                value={stopBudget}
                onChange={(e) => setStopBudget(e.target.value)}
                placeholder="1000"
                className="input-field text-xs py-2"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Section Description / Hotel Notes</label>
              <textarea
                value={stopNotes}
                onChange={(e) => setStopNotes(e.target.value)}
                placeholder="Hotel in city center, flight details, or key notes..."
                rows={2}
                className="input-field text-xs py-2 resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddStop(false)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddStop}
                disabled={!selectedCity || !stopStartDate || !stopEndDate || addingStop}
                className="btn-primary text-xs py-2 px-6 flex items-center gap-1.5 disabled:opacity-50"
              >
                {addingStop ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Add Section
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
