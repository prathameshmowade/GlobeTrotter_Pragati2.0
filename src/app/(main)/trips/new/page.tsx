'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { City } from '@/types';
import {
  Calendar,
  MapPin,
  FileText,
  Loader2,
  ArrowLeft,
  Sparkles,
  Globe,
  PlusCircle,
  Check,
} from 'lucide-react';

function CreateTripForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlace = searchParams.get('place') || '';

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-09-10');
  const [selectedPlaceId, setSelectedPlaceId] = useState(initialPlace);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [cities, setCities] = useState<City[]>([]);
  const [citySearch, setCitySearch] = useState('');

  useEffect(() => {
    const fetchCities = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('cities')
        .select('*')
        .order('popularity', { ascending: false });
      if (data) {
        setCities(data as City[]);
        if (initialPlace) {
          const match = (data as City[]).find((c) => c.id === initialPlace);
          if (match) {
            setCitySearch(`${match.name}, ${match.country}`);
            setName(`Adventure in ${match.name}`);
          }
        }
      }
    };
    fetchCities();
  }, [initialPlace]);

  const filteredCities = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(citySearch.toLowerCase()) ||
      c.country.toLowerCase().includes(citySearch.toLowerCase())
  );

  const suggestedItems = [
    { title: 'Paris Architectural Highlights', place: 'Paris', icon: '🏛️', desc: 'Eiffel Tower, Louvre, Le Marais walking tour' },
    { title: 'Tokyo Culinary & Temple Tour', place: 'Tokyo', icon: '🍜', desc: 'Asakusa Senso-ji, Tsukiji Market, Shinjuku ramen' },
    { title: 'Rome Gladiator & Vatican Walk', place: 'Rome', icon: '🎭', desc: 'Colosseum floor access, Vatican museums, Trastevere' },
    { title: 'Bali Beach & Cultural Safari', place: 'Bali', icon: '🌴', desc: 'Ubud rice terraces, Uluwatu sunset fire dance, surfing' },
    { title: 'Barcelona Gaudí Exploration', place: 'Barcelona', icon: '🎨', desc: 'Sagrada Familia, Park Güell, Barceloneta tapas' },
    { title: 'Cape Town Coastal Adventure', place: 'Cape Town', icon: '🌊', desc: 'Table Mountain cable car, Boulders Beach penguins' },
  ];

  const handleSelectSuggestion = (item: typeof suggestedItems[0]) => {
    const matchedCity = cities.find((c) => c.name.toLowerCase() === item.place.toLowerCase());
    if (matchedCity) {
      setSelectedPlaceId(matchedCity.id);
      setCitySearch(`${matchedCity.name}, ${matchedCity.country}`);
      setName(item.title);
      setDescription(item.desc);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter a trip name');
      return;
    }
    if (!startDate) {
      setError('Please select a start date');
      return;
    }
    if (!endDate) {
      setError('Please select an end date');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError('End date must be after start date');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const selectedCity = cities.find((c) => c.id === selectedPlaceId);

      const { data: trip, error: tripError } = await supabase
        .from('trips')
        .insert({
          user_id: user?.id || 'user-demo-1',
          name: name.trim(),
          description: description.trim() || null,
          start_date: startDate,
          end_date: endDate,
          cover_url: selectedCity?.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80',
          status: 'upcoming',
          total_budget: 2500,
        })
        .select()
        .single();

      if (tripError) throw tripError;

      // If a place was selected, create the first section/stop
      if (selectedPlaceId && trip) {
        await supabase.from('trip_stops').insert({
          trip_id: trip.id,
          city_id: selectedPlaceId,
          start_date: startDate,
          end_date: endDate,
          order_index: 0,
          budget: 1200,
          notes: description || 'First destination section',
        });
      }

      router.push(`/trips/${trip.id}/itinerary`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create trip');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-500" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-blue-600" />
            Create a new Trip (Screen 4)
          </h1>
          <p className="text-xs text-slate-500">Plan your multi-city journey, assign dates, and select destinations.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Screen 4 Wireframe: Plan a new trip Card */}
        <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Plan a new trip
          </h2>

          {/* Trip Name */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Trip Name:
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., European Summer Explorer or Japan Golden Week"
              className="input-field text-sm font-semibold"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Start Date */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Start Date:
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="input-field !pl-9 text-xs py-2"
                  required
                />
              </div>
            </div>

            {/* End Date */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                End Date:
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-field !pl-9 text-xs py-2"
                  required
                />
              </div>
            </div>
          </div>

          {/* Select a Place */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              Select a Place :
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={citySearch}
                onChange={(e) => {
                  setCitySearch(e.target.value);
                  setSelectedPlaceId('');
                }}
                placeholder="Type or search city (e.g. Paris, Tokyo, Rome, Barcelona)..."
                className="input-field !pl-9 text-xs py-2"
              />
            </div>

            {citySearch && !selectedPlaceId && (
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg p-1.5 space-y-1 z-20 relative">
                {filteredCities.slice(0, 6).map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlaceId(city.id);
                      setCitySearch(`${city.name}, ${city.country}`);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-blue-50 text-left transition-colors text-xs"
                  >
                    <img src={city.image_url} alt="" className="w-8 h-8 rounded-md object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800">{city.name}</p>
                      <p className="text-[11px] text-slate-400">{city.country} · {city.region}</p>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">{'$'.repeat(city.cost_index)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Trip Description */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Trip Description:
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline what you want to achieve or experience during this trip..."
              rows={2}
              className="input-field text-xs py-2 resize-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
              {error}
            </div>
          )}
        </div>

        {/* Screen 4 Wireframe: Suggestion for Places to Visit / Activities to perform */}
        <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Suggestion for Places to Visit/Activites to preform
            </h2>
            <span className="text-xs text-slate-400">Click any card to auto-fill details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {suggestedItems.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 text-left transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 group-hover:bg-blue-200 text-slate-700 group-hover:text-blue-800 transition-colors">
                      {item.place}
                    </span>
                  </div>
                  <h3 className="font-bold text-xs text-slate-800 group-hover:text-blue-700 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {item.desc}
                  </p>
                </div>
                <p className="text-[10px] font-bold text-blue-600 mt-2">
                  + Select this template
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary text-xs py-2.5 px-5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary text-xs py-2.5 px-8 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Trip...
              </>
            ) : (
              'Save & Build Itinerary'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateTripPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto min-h-[400px] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <CreateTripForm />
    </Suspense>
  );
}

