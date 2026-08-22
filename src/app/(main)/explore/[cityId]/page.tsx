'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, CATEGORY_LABELS } from '@/lib/utils';
import type { City, Activity } from '@/types';
import { ArrowLeft, MapPin, DollarSign, Clock, Star, TrendingUp, Plus } from 'lucide-react';

export default function CityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const cityId = params.cityId as string;
  const [city, setCity] = useState<City | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const supabase = createClient();
      const { data: cityData } = await supabase.from('cities').select('*').eq('id', cityId).single();
      if (cityData) setCity(cityData as City);

      const { data: actData } = await supabase
        .from('activities')
        .select('*')
        .eq('city_id', cityId)
        .order('rating', { ascending: false });
      if (actData) setActivities(actData as Activity[]);
      setIsLoading(false);
    };
    fetch();
  }, [cityId]);

  if (isLoading) return <div className="skeleton h-96 rounded-xl max-w-4xl mx-auto" />;
  if (!city) return <div className="text-center py-20"><p>City not found</p></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => router.back()} className="p-2 rounded-xl hover:bg-gray-100">
        <ArrowLeft className="w-5 h-5 text-gray-500" />
      </button>

      {/* Hero */}
      <div className="relative h-64 rounded-2xl overflow-hidden">
        <img src={city.image_url} alt={city.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">{city.name}</h1>
            <p className="text-white/80">{city.country} · {city.region}</p>
          </div>
          <button
            onClick={() => router.push(`/trips/new?cityId=${city.id}`)}
            className="btn-primary py-2.5 px-5 text-sm font-semibold shadow-lg self-start sm:self-auto flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Plan Trip Here
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-4 text-center">
          <DollarSign className="w-5 h-5 text-amber-500 mx-auto mb-1" />
          <p className="font-bold text-gray-800">{'$'.repeat(city.cost_index)}</p>
          <p className="text-xs text-gray-500">Cost Level</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <TrendingUp className="w-5 h-5 text-green-500 mx-auto mb-1" />
          <p className="font-bold text-gray-800">{city.popularity}%</p>
          <p className="text-xs text-gray-500">Popularity</p>
        </div>
        <div className="glass-card rounded-xl p-4 text-center">
          <MapPin className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="font-bold text-gray-800">{activities.length}</p>
          <p className="text-xs text-gray-500">Activities</p>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <p className="text-gray-700 leading-relaxed">{city.description}</p>
      </div>

      {/* Activities */}
      <div className="glass-card rounded-xl p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Activities in {city.name}</h2>
        <div className="space-y-3">
          {activities.map(act => (
            <div key={act.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
              <img src={act.image_url} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-800">{act.name}</h3>
                <p className="text-sm text-gray-500 truncate">{act.description}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span>{CATEGORY_LABELS[act.category]}</span>
                  <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> {act.duration_hours}h</span>
                  <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400" /> {act.rating}</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-semibold text-gray-800">{formatCurrency(act.avg_cost)}</p>
                <button className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 mt-1">
                  <Plus className="w-3 h-3" /> Add to Trip
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
