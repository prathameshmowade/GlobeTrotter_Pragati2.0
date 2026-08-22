'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, CATEGORY_LABELS, getDaysBetween } from '@/lib/utils';
import type { TripStop, StopActivity, City, Activity, Trip } from '@/types';
import { ArrowLeft, Calendar, Clock, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TimelinePage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [stops, setStops] = useState<(TripStop & { city?: City; stop_activities?: (StopActivity & { activity?: Activity })[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar'>('timeline');
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const fetchData = useCallback(async () => {
    const supabase = createClient();
    const { data: tripData } = await supabase.from('trips').select('*').eq('id', tripId).single();
    if (tripData) {
      setTrip(tripData as Trip);
      setCalendarMonth(new Date(tripData.start_date));
    }

    const { data: stopsData } = await supabase
      .from('trip_stops')
      .select('*, city:cities(*), stop_activities(*, activity:activities(*))')
      .eq('trip_id', tripId)
      .order('order_index');
    if (stopsData) setStops(stopsData as typeof stops);
    setIsLoading(false);
  }, [tripId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Build day-by-day plan
  const dayPlans: { date: Date; dayNum: number; city?: City; activities: (StopActivity & { activity?: Activity })[] }[] = [];
  
  if (trip) {
    const start = new Date(trip.start_date);
    const end = new Date(trip.end_date);
    let dayNum = 1;
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const stop = stops.find(s => dateStr >= s.start_date && dateStr <= s.end_date);
      const activities = stop?.stop_activities?.filter(sa => sa.date === dateStr || (!sa.date && dateStr === stop.start_date)) || [];
      
      dayPlans.push({
        date: new Date(d),
        dayNum,
        city: stop?.city,
        activities,
      });
      dayNum++;
    }
  }

  // Calendar helpers
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
  const monthName = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const isInTrip = (day: number) => {
    if (!trip) return false;
    const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
    const start = new Date(trip.start_date);
    const end = new Date(trip.end_date);
    return date >= start && date <= end;
  };

  const getTripNameForDay = (day: number) => {
    const dateStr = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day).toISOString().split('T')[0];
    const stop = stops.find(s => dateStr >= s.start_date && dateStr <= s.end_date);
    return stop?.city?.name || '';
  };

  if (isLoading) {
    return <div className="max-w-4xl mx-auto"><div className="skeleton h-96 rounded-xl" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.push(`/trips/${tripId}`)} className="p-2 rounded-xl hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800">Trip Timeline</h1>
          <p className="text-sm text-gray-500">{trip?.name}</p>
        </div>
        <div className="flex rounded-xl bg-gray-100 p-1">
          <button
            onClick={() => setViewMode('timeline')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'timeline' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              viewMode === 'calendar' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500'
            }`}
          >
            Calendar
          </button>
        </div>
      </div>

      {viewMode === 'timeline' ? (
        /* Timeline View */
        <div className="relative pl-10">
          <div className="timeline-line" />
          
          {dayPlans.map((day, i) => (
            <div key={i} className="relative mb-6 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="absolute -left-10 top-1">
                <div className="timeline-dot" />
              </div>
              
              <div className="glass-card rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                      Day {day.dayNum}
                    </span>
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(day.date.toISOString())}
                    </span>
                  </div>
                  {day.city && (
                    <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
                      📍 {day.city.name}
                    </span>
                  )}
                </div>

                {day.activities.length > 0 ? (
                  <div className="space-y-2">
                    {day.activities.map((sa) => (
                      <div key={sa.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                        <div className="text-left min-w-[60px] text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {sa.start_time || '—'}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">{sa.activity?.name}</p>
                          <p className="text-xs text-gray-500">{CATEGORY_LABELS[sa.activity?.category || '']}</p>
                        </div>
                        <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {formatCurrency(Number(sa.estimated_cost))}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-2">No activities planned</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Calendar View */
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            </button>
            <h3 className="text-lg font-bold text-gray-800">{monthName}</h3>
            <button
              onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
              <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for first day offset */}
            {[...Array(firstDayOfMonth)].map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day" />
            ))}
            
            {/* Days */}
            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const inTrip = isInTrip(day);
              const tripName = inTrip ? getTripNameForDay(day) : '';
              
              return (
                <div
                  key={day}
                  className={`calendar-day flex-col gap-0.5 ${inTrip ? 'trip-day' : ''}`}
                  title={tripName}
                >
                  <span className="text-sm">{day}</span>
                  {inTrip && tripName && (
                    <span className="text-[9px] font-medium truncate w-full text-center leading-tight">
                      {tripName}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded gradient-primary" />
              <span className="text-xs text-gray-500">Trip Days</span>
            </div>
            {stops.map(stop => (
              <div key={stop.id} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-400" />
                <span className="text-xs text-gray-500">{stop.city?.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
