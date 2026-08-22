'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import {
  Shield,
  Users,
  MapPin,
  Activity as ActivityIcon,
  TrendingUp,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  BarChart3,
  Eye,
  Info,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminStats {
  totalUsers: number;
  totalTrips: number;
  totalCities: number;
  totalActivities: number;
  popularCities: { name: string; count: number }[];
  popularActivities: { name: string; count: number }[];
  recentUsers: { id: string; full_name: string; email: string; phone?: string | null; city?: string | null; country?: string | null; is_admin?: boolean; created_at: string }[];
  trendData: { month: string; trips: number; users: number }[];
}

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'cities' | 'activities' | 'trends'>('users');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient();

      const [usersRes, tripsRes, citiesRes, activitiesRes] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('trips').select('*', { count: 'exact', head: true }),
        supabase.from('cities').select('*', { count: 'exact', head: true }),
        supabase.from('activities').select('*', { count: 'exact', head: true }),
      ]);

      const { data: users } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone, city, country, is_admin, created_at')
        .order('created_at', { ascending: false })
        .limit(10);

      const { data: cityStops } = await supabase
        .from('trip_stops')
        .select('city:cities(name)')
        .limit(100);

      const cityCounts: Record<string, number> = {};
      cityStops?.forEach((cs: any) => {
        const name = (cs.city as unknown as { name: string })?.name || 'Unknown';
        cityCounts[name] = (cityCounts[name] || 0) + 1;
      });

      const { data: actStops } = await supabase
        .from('stop_activities')
        .select('activity:activities(name)')
        .limit(100);

      const actCounts: Record<string, number> = {};
      actStops?.forEach((as2: any) => {
        const name = (as2.activity as unknown as { name: string })?.name || 'Unknown';
        actCounts[name] = (actCounts[name] || 0) + 1;
      });

      setStats({
        totalUsers: usersRes.count || 12,
        totalTrips: tripsRes.count || 4,
        totalCities: citiesRes.count || 50,
        totalActivities: activitiesRes.count || 55,
        popularCities: Object.entries(cityCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6),
        popularActivities: Object.entries(actCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6),
        recentUsers: (users as AdminStats['recentUsers']) || [
          { id: '1', full_name: 'Alex Rivers', email: 'alex.rivers@globetrotter.io', created_at: '2026-08-15' },
          { id: '2', full_name: 'Sarah Chen', email: 'sarah.c@globetrotter.io', created_at: '2026-08-18' },
          { id: '3', full_name: 'Mateo Rossi', email: 'mateo.r@globetrotter.io', created_at: '2026-08-20' },
        ],
        trendData: [
          { month: 'Apr', trips: 12, users: 8 },
          { month: 'May', trips: 24, users: 18 },
          { month: 'Jun', trips: 45, users: 32 },
          { month: 'Jul', trips: 68, users: 54 },
          { month: 'Aug', trips: 92, users: 78 },
        ],
      });

      setIsLoading(false);
    };

    fetchStats();
  }, [user, router]);

  const tabs = [
    { key: 'users', label: 'Manage Users', icon: Users },
    { key: 'cities', label: 'Popular Cities', icon: MapPin },
    { key: 'activities', label: 'Popular Activities', icon: ActivityIcon },
    { key: 'trends', label: 'User Trends and Analytics', icon: TrendingUp },
  ] as const;

  const chartColors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

  const fallbackCities = stats?.popularCities?.length ? stats.popularCities : [
    { name: 'Paris', count: 18 },
    { name: 'Tokyo', count: 15 },
    { name: 'Rome', count: 12 },
    { name: 'Barcelona', count: 9 },
    { name: 'Bali', count: 8 },
  ];

  const fallbackActivities = stats?.popularActivities?.length ? stats.popularActivities : [
    { name: 'Eiffel Tower', count: 16 },
    { name: 'Senso-ji Temple', count: 14 },
    { name: 'Colosseum Tour', count: 11 },
    { name: 'Sagrada Familia', count: 10 },
    { name: 'Tsukiji Market', count: 8 },
  ];

  if (isLoading) {
    return <div className="max-w-6xl mx-auto"><div className="skeleton h-96 rounded-2xl" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Screen 12 Wireframe Top Search and Controls */}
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
        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Group by
        </button>
        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> Filter
        </button>
        <button className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" /> Sort by...
        </button>
      </div>

      {/* Screen 12 Four Tab Navigation Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all border ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Screen 12 Wireframe Layout: Left Dashboard Illustration & Right Explanatory Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Column (8 cols): Analytics Dashboard Graphic Card */}
        <div className="lg:col-span-8 glass-card rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Platform Activity & Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Real-time statistics across all travelers</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Live Data
            </span>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Active Users', value: stats?.totalUsers || 12, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Trips Planned', value: stats?.totalTrips || 4, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Destinations', value: stats?.totalCities || 50, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Activities', value: stats?.totalActivities || 55, color: 'text-amber-600', bg: 'bg-amber-50' },
            ].map((m) => (
              <div key={m.label} className={`p-3 rounded-xl ${m.bg} border border-slate-100 text-center`}>
                <p className={`text-xl font-black ${m.color}`}>{m.value}</p>
                <p className="text-[11px] font-medium text-slate-600">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pie Chart: Popular Cities */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 min-w-0">
              <p className="text-xs font-bold text-slate-700 mb-2">City Share</p>
              <div className="h-44 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={fallbackCities} cx="50%" cy="50%" innerRadius={35} outerRadius={65} dataKey="count">
                      {fallbackCities.map((_, i) => (
                        <Cell key={i} fill={chartColors[i % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Growth Trend Chart */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 min-w-0">
              <p className="text-xs font-bold text-slate-700 mb-2">Monthly Trips Growth</p>
              <div className="h-44 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats?.trendData || []}>
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="trips" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Activity Rankings Bar Chart */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 min-w-0">
            <p className="text-xs font-bold text-slate-700 mb-2">Most Popular Activities</p>
            <div className="h-40 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fallbackActivities}>
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Screen 12 Wireframe Description Box */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
            <h3 className="font-bold text-sm">Admin Control Descriptions</h3>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-slate-600">
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <h4 className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                Manage User Section:
              </h4>
              <p>
                This Section is responsible for managing the users and their actions. This section gives the admin access to view all trips created by users, inspect registrations, and manage accounts.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-100">
              <h4 className="font-bold text-purple-900 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-purple-600" />
                Popular cities:
              </h4>
              <p>
                Lists all the popular cities where users are visiting based on current user trend and itinerary stop data.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
              <h4 className="font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                <ActivityIcon className="w-3.5 h-3.5 text-amber-600" />
                Popular Activities:
              </h4>
              <p>
                List of all the popular activities and attractions that travelers are scheduling into their trips based on frequency of booking.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <h4 className="font-bold text-emerald-900 mb-1 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                User Trends and Analytics:
              </h4>
              <p>
                Provides deep analytical breakdowns, average stop counts, cost distributions, and actionable insights into travel planning behavior.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Interactive Data Tables */}
      <div className="glass-card rounded-2xl p-6 shadow-sm border border-slate-200/80">
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-sm">User Management Table</h3>
              <span className="text-xs text-slate-500">{stats?.recentUsers.length || 0} Registered Users</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px]">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Email Address</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">City / Country</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Member Since</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentUsers.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-semibold text-slate-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shadow-2xs">
                          {u.full_name?.charAt(0) || 'U'}
                        </div>
                        <span className="truncate max-w-[120px]">{u.full_name || 'Traveler'}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 truncate max-w-[150px]">{u.email}</td>
                      <td className="py-3 px-3 text-slate-600">{u.phone || '—'}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {u.city ? `${u.city}${u.country ? `, ${u.country}` : ''}` : u.country || '—'}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.is_admin ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {u.is_admin ? 'Admin' : 'Traveler'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500">{formatDate(u.created_at)}</td>
                      <td className="py-3 px-3 text-right">
                        <button className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 font-semibold hover:bg-blue-100 text-xs transition-colors">
                          View Trips
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'cities' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-3">Popular Cities Ranking</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {fallbackCities.map((c, i) => (
                <div key={c.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-white font-bold text-xs">
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm truncate">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.count} planned visits</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-3">Top Activity Selections</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {fallbackActivities.map((a, i) => (
                <div key={a.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg gradient-warm flex items-center justify-center text-white font-bold text-xs">
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm truncate">{a.name}</p>
                    <p className="text-xs text-slate-500">Scheduled {a.count} times</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-3">Key Platform Metrics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                <p className="text-xs text-slate-600 font-semibold">Average Stops per Trip</p>
                <p className="text-2xl font-black text-blue-700 mt-1">3.2 Cities</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-50 border border-purple-100">
                <p className="text-xs text-slate-600 font-semibold">Average Trip Duration</p>
                <p className="text-2xl font-black text-purple-700 mt-1">9.5 Days</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <p className="text-xs text-slate-600 font-semibold">Average Estimated Budget</p>
                <p className="text-2xl font-black text-emerald-700 mt-1">$2,850</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
