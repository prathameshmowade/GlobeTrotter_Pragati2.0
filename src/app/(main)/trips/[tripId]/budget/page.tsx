'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, getDaysBetween, BUDGET_COLORS, CATEGORY_LABELS } from '@/lib/utils';
import type { TripStop, StopActivity, City, Activity, Trip } from '@/types';
import {
  ArrowLeft,
  DollarSign,
  Calendar,
  AlertTriangle,
  TrendingUp,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowDown,
  Clock,
  Star,
  MapPin,
  PieChart as PieIcon,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function ItineraryViewBudgetPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [stops, setStops] = useState<(TripStop & { city?: City; stop_activities?: (StopActivity & { activity?: Activity })[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Wireframe Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'time' | 'cost' | 'name'>('time');
  const [groupBy, setGroupBy] = useState<'day' | 'category'>('day');
  const [showCharts, setShowCharts] = useState(true);

  const fetchData = useCallback(async () => {
    const supabase = createClient();
    const { data: tripData } = await supabase.from('trips').select('*').eq('id', tripId).single();
    if (tripData) setTrip(tripData as Trip);

    const { data: stopsData } = await supabase
      .from('trip_stops')
      .select('*, city:cities(*), stop_activities(*, activity:activities(*))')
      .eq('trip_id', tripId)
      .order('order_index');
    if (stopsData) {
      setStops(stopsData as typeof stops);
    }
    setIsLoading(false);
  }, [tripId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Filter stops based on selected place
  const activeStops = stops.filter(s => selectedPlaceId === 'all' || s.city_id === selectedPlaceId || s.id === selectedPlaceId);
  const selectedPlaceName = selectedPlaceId === 'all' 
    ? (stops.length > 0 ? stops.map(s => s.city?.name).filter(Boolean).join(', ') : 'All Stops')
    : stops.find(s => s.city_id === selectedPlaceId || s.id === selectedPlaceId)?.city?.name || 'Selected Place';

  // Calculate totals and breakdowns
  const categoryBreakdown: Record<string, number> = {};
  const dayBreakdown: Record<string, number> = {};
  let totalCost = 0;

  activeStops.forEach(stop => {
    stop.stop_activities?.forEach(sa => {
      const cat = sa.activity?.category || 'other';
      const cost = Number(sa.estimated_cost) || 0;
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + cost;
      
      const date = sa.date || stop.start_date;
      dayBreakdown[date] = (dayBreakdown[date] || 0) + cost;
      
      totalCost += cost;
    });
    if (stop.budget) {
      categoryBreakdown['accommodation'] = (categoryBreakdown['accommodation'] || 0) + Number(stop.budget);
      totalCost += Number(stop.budget);
    }
  });

  const pieData = Object.entries(categoryBreakdown).map(([key, value]) => ({
    name: CATEGORY_LABELS[key] || key,
    value,
    color: BUDGET_COLORS[key as keyof typeof BUDGET_COLORS] || '#94a3b8',
  }));

  const barData = Object.entries(dayBreakdown)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, cost], i) => ({
      name: `Day ${i + 1}`,
      date,
      cost,
    }));

  const days = trip ? getDaysBetween(trip.start_date, trip.end_date) : 1;
  const avgPerDay = totalCost / Math.max(days, 1);
  const budgetLimit = Number(trip?.total_budget) || 0;
  const isOverBudget = budgetLimit > 0 && totalCost > budgetLimit;

  // Build Day-wise activity pairs for the wireframe flowchart
  const dayGroups: { dayLabel: string; date: string; stopName: string; items: (StopActivity & { activity?: Activity })[] }[] = [];
  
  activeStops.forEach((stop, stopIdx) => {
    const activities = (stop.stop_activities || []).filter(sa => {
      if (!searchQuery) return true;
      return sa.activity?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             sa.activity?.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
             sa.activity?.category.toLowerCase().includes(searchQuery.toLowerCase());
    });

    if (sortBy === 'cost') {
      activities.sort((a, b) => Number(b.estimated_cost) - Number(a.estimated_cost));
    } else if (sortBy === 'name') {
      activities.sort((a, b) => (a.activity?.name || '').localeCompare(b.activity?.name || ''));
    }

    dayGroups.push({
      dayLabel: `Day ${stopIdx + 1}`,
      date: stop.start_date,
      stopName: stop.city?.name || 'Stop',
      items: activities,
    });
  });

  if (isLoading) {
    return <div className="max-w-5xl mx-auto"><div className="skeleton h-96 rounded-xl" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Return */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push(`/trips/${tripId}`)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Itinerary View & Budget</h1>
            <p className="text-xs text-gray-400">{trip?.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCharts(!showCharts)}
            className="btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3"
          >
            <PieIcon className="w-3.5 h-3.5 text-blue-500" />
            {showCharts ? 'Hide Visual Charts' : 'Show Visual Charts'}
          </button>
          <button
            onClick={() => router.push(`/trips/${tripId}/itinerary`)}
            className="btn-primary text-xs flex items-center gap-1 py-1.5 px-3"
          >
            <Plus className="w-3.5 h-3.5" /> Edit Stops
          </button>
        </div>
      </div>

      {/* Screen 9 Wireframe: Top Search & Filters Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search bar ...."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10 text-sm py-2"
          />
        </div>
        <button
          onClick={() => setGroupBy(groupBy === 'day' ? 'category' : 'day')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Group by: {groupBy}
        </button>
        <button
          onClick={() => setSelectedPlaceId(selectedPlaceId === 'all' ? (stops[0]?.city_id || 'all') : 'all')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <MapPin className="w-3.5 h-3.5 text-purple-500" /> Filter: {selectedPlaceId === 'all' ? 'All' : selectedPlaceName}
        </button>
        <button
          onClick={() => setSortBy(sortBy === 'time' ? 'cost' : sortBy === 'cost' ? 'name' : 'time')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <ArrowUpDown className="w-3.5 h-3.5" /> Sort by: {sortBy}
        </button>
      </div>

      {/* Place Selector Pills */}
      {stops.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedPlaceId('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedPlaceId === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            🌍 All Places ({stops.length})
          </button>
          {stops.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedPlaceId(s.city_id || s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedPlaceId === (s.city_id || s.id)
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <span>📍 {s.city?.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Screen 9 Wireframe Header */}
      <div className="glass-card rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
              Itinerary for a selected place
            </h2>
            <p className="text-sm text-blue-600 font-medium mt-0.5 flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {selectedPlaceName}
            </p>
          </div>
          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-xs text-gray-400 font-medium">Estimated Total</p>
              <p className="text-2xl font-black text-gray-800">{formatCurrency(totalCost)}</p>
            </div>
            {budgetLimit > 0 && (
              <div className="border-l border-gray-200 pl-4">
                <p className="text-xs text-gray-400 font-medium">Budget Limit</p>
                <p className={`text-lg font-bold ${isOverBudget ? 'text-red-500' : 'text-emerald-600'}`}>
                  {formatCurrency(budgetLimit)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Screen 9 Table Column Headers: Physical Activity & Expense */}
        <div className="grid grid-cols-12 gap-4 pb-3 px-2 border-b border-gray-200/80 text-xs font-bold uppercase tracking-wider text-gray-500">
          <div className="col-span-2 md:col-span-2">Day</div>
          <div className="col-span-6 md:col-span-6 text-center md:text-left">Physical Activity</div>
          <div className="col-span-4 md:col-span-4 text-right">Expense</div>
        </div>

        {/* Flowchart Rows Grouped by Day */}
        <div className="space-y-8 mt-4">
          {dayGroups.map((group, gIdx) => (
            <div key={gIdx} className="grid grid-cols-12 gap-4 items-start pt-2">
              {/* Left Column: Day Badge */}
              <div className="col-span-2 md:col-span-2">
                <div className="inline-flex flex-col items-center">
                  <span className="px-3 py-1.5 rounded-xl gradient-primary text-white font-bold text-xs shadow-md shadow-blue-500/20">
                    {group.dayLabel}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium mt-1 text-center">
                    {group.stopName}
                  </span>
                </div>
              </div>

              {/* Middle & Right Column: Activity and Aligned Expense with Flow Arrows */}
              <div className="col-span-10 md:col-span-10 space-y-4">
                {group.items.length === 0 ? (
                  <div className="p-4 rounded-xl bg-gray-50 text-center text-xs text-gray-400 border border-dashed border-gray-200">
                    No activities scheduled for this stop. Click &quot;Edit Stops&quot; to add experiences.
                  </div>
                ) : (
                  group.items.map((item, itemIdx) => (
                    <div key={item.id} className="space-y-3">
                      {/* Dual-Column Activity + Expense Box */}
                      <div className="grid grid-cols-10 gap-3 items-center">
                        {/* Physical Activity Box */}
                        <div className="col-span-6 p-4 rounded-xl bg-white border border-gray-200/90 shadow-sm hover:border-blue-300 hover:shadow-md transition-all flex items-center gap-3">
                          {item.activity?.image_url && (
                            <img
                              src={item.activity.image_url}
                              alt=""
                              className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-800 text-sm truncate">
                              {item.activity?.name || 'Activity'}
                            </h4>
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
                                {CATEGORY_LABELS[item.activity?.category || ''] || item.activity?.category}
                              </span>
                              {item.activity?.duration_hours && (
                                <span className="flex items-center gap-0.5">
                                  <Clock className="w-3 h-3 text-gray-400" />
                                  {item.activity.duration_hours}h
                                </span>
                              )}
                              {item.activity?.rating && (
                                <span className="flex items-center gap-0.5 text-amber-500 font-medium">
                                  <Star className="w-3 h-3 fill-amber-400" />
                                  {item.activity.rating}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Expense Box */}
                        <div className="col-span-4 p-4 rounded-xl bg-gradient-to-br from-emerald-50/70 to-teal-50/70 border border-emerald-200/80 shadow-sm text-right flex flex-col justify-center">
                          <p className="text-xs text-emerald-800/70 font-semibold uppercase tracking-wider">
                            Estimated Cost
                          </p>
                          <p className="text-base md:text-lg font-black text-emerald-700">
                            {formatCurrency(Number(item.estimated_cost))}
                          </p>
                          <span className="text-[10px] text-gray-400 truncate">
                            {item.notes || 'Activity ticket & booking'}
                          </span>
                        </div>
                      </div>

                      {/* Flowchart Arrow ↓ connecting consecutive physical activities */}
                      {itemIdx < group.items.length - 1 && (
                        <div className="grid grid-cols-10 gap-3">
                          <div className="col-span-6 flex justify-center py-0.5">
                            <div className="w-6 h-6 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-500 animate-bounce">
                              <ArrowDown className="w-3.5 h-3.5" />
                            </div>
                          </div>
                          <div className="col-span-4" />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Charts Section (Pie & Bar Breakdown) */}
      {showCharts && (
        <div className="space-y-6 animate-fade-in">
          {/* Over-budget Alert */}
          {isOverBudget && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 animate-scale-in">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">
                You are <strong>{formatCurrency(totalCost - budgetLimit)}</strong> over your set budget limit of {formatCurrency(budgetLimit)}.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pie Chart: Cost by Category */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-emerald-500" /> Cost Breakdown by Category
              </h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value) || 0)} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-gray-400 text-center py-12">No expenses recorded yet</p>
              )}
            </div>

            {/* Bar Chart: Cost per Day */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-blue-500" /> Daily Expenditure
              </h3>
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: any) => formatCurrency(Number(value) || 0)} />
                    <Bar dataKey="cost" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-gray-400 text-center py-12">No expenses recorded yet</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
