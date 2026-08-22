import { createBrowserClient } from '@supabase/ssr';
import {
  mockProfile,
  mockProfiles,
  mockCities,
  mockActivities,
  mockTrips,
  mockStops,
  mockStopActivities,
  mockCommunityPosts,
} from '@/lib/data/mock-db';
import type { Profile, Trip, TripStop, StopActivity, CommunityPost } from '@/types';

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && !url.includes('your-project.supabase.co') && url.startsWith('https://');
};

// In-memory store initialized with seed data (for local offline state persistence in session)
let localTrips: Trip[] = [...mockTrips];
let localStops: TripStop[] = [...mockStops];
let localStopActivities: StopActivity[] = [...mockStopActivities];
let localPosts: CommunityPost[] = [...mockCommunityPosts];
let localProfiles: Profile[] = [...mockProfiles];
let localCurrentUser: Profile | null = mockProfile;

// Initialize from localStorage if on browser
if (typeof window !== 'undefined') {
  try {
    const storedUsers = localStorage.getItem('globetrotter_all_users');
    if (storedUsers) {
      localProfiles = JSON.parse(storedUsers);
    }
  } catch {}
}

export function createClient(): any {
  if (isSupabaseConfigured()) {
    try {
      return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
    } catch {
      // Fallback to local
    }
  }

  // --- Local Offline Client ---
  return {
    auth: {
      async getUser() {
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('globetrotter_user');
          if (stored) {
            try {
              localCurrentUser = JSON.parse(stored);
            } catch {
              localCurrentUser = mockProfile;
            }
          }
        }
        return { data: { user: localCurrentUser ? { id: localCurrentUser.id, email: localCurrentUser.email, user_metadata: { full_name: localCurrentUser.full_name } } : null }, error: null };
      },
      async signInWithPassword({ email }: { email: string; password?: string }) {
        const existing = localProfiles.find(p => p.email.toLowerCase() === email.toLowerCase());
        const user: Profile = existing || {
          ...mockProfile,
          id: `user-${Date.now()}`,
          email: email || mockProfile.email,
          full_name: email ? email.split('@')[0].replace('.', ' ') : mockProfile.full_name,
        };
        localCurrentUser = user;
        if (!existing) {
          localProfiles.unshift(user);
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_user', JSON.stringify(user));
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
          document.cookie = `globetrotter_session=true; path=/; max-age=86400; SameSite=Lax`;
        }
        return { data: { user, session: {} }, error: null };
      },
      async signUp({ email, options }: { email: string; password?: string; options?: { data?: Record<string, any> } }) {
        const fullName = options?.data?.full_name || email.split('@')[0];
        const user: Profile = {
          id: `user-${Date.now()}`,
          full_name: fullName,
          email: email || 'user@example.com',
          phone: options?.data?.phone || null,
          city: options?.data?.city || null,
          country: options?.data?.country || null,
          additional_info: options?.data?.additional_info || null,
          avatar_url: null,
          preferences: {},
          is_admin: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        localCurrentUser = user;
        localProfiles.unshift(user);
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_user', JSON.stringify(user));
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
          document.cookie = `globetrotter_session=true; path=/; max-age=86400; SameSite=Lax`;
        }
        return { data: { user, session: {} }, error: null };
      },
      async signOut() {
        localCurrentUser = null;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('globetrotter_user');
          document.cookie = `globetrotter_session=; path=/; max-age=0; SameSite=Lax`;
        }
        return { error: null };
      },
    },

    from(table: string) {
      return createQueryBuilder(table);
    },
  };
}

function createQueryBuilder(table: string) {
  let selectFields = '*';
  let filters: Array<(item: any) => boolean> = [];
  let sortFn: ((a: any, b: any) => number) | null = null;
  let limitCount: number | null = null;
  let isSingle = false;
  let countType: string | null = null;

  const builder: any = {
    select(fields = '*', options?: { count?: string; head?: boolean }) {
      selectFields = fields;
      if (options?.count) countType = options.count;
      return builder;
    },
    eq(field: string, value: any) {
      filters.push((item) => item[field] === value);
      return builder;
    },
    neq(field: string, value: any) {
      filters.push((item) => item[field] !== value);
      return builder;
    },
    in(field: string, values: any[]) {
      filters.push((item) => values.includes(item[field]));
      return builder;
    },
    ilike(field: string, pattern: string) {
      const regex = new RegExp(pattern.replace(/%/g, '.*'), 'i');
      filters.push((item) => regex.test(item[field] || ''));
      return builder;
    },
    order(field: string, options?: { ascending?: boolean }) {
      const asc = options?.ascending !== false;
      sortFn = (a, b) => {
        if (a[field] < b[field]) return asc ? -1 : 1;
        if (a[field] > b[field]) return asc ? 1 : -1;
        return 0;
      };
      return builder;
    },
    limit(n: number) {
      limitCount = n;
      return builder;
    },
    single() {
      isSingle = true;
      return builder;
    },
    upsert(record: any) {
      if (table === 'profiles') {
        const updatedUser: Profile = { ...(localCurrentUser || mockProfile), ...record };
        localCurrentUser = updatedUser;
        const idx = localProfiles.findIndex(p => p.id === updatedUser.id);
        if (idx >= 0) {
          localProfiles[idx] = updatedUser;
        } else {
          localProfiles.unshift(updatedUser);
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_user', JSON.stringify(updatedUser));
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
        }
      }
      return Promise.resolve({ data: record, error: null });
    },
    async insert(records: any | any[]) {
      const arr = Array.isArray(records) ? records : [records];
      const inserted = arr.map((r, i) => ({
        ...r,
        id: r.id || `${table}-${Date.now()}-${i}`,
        created_at: r.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));

      if (table === 'trips') {
        localTrips.unshift(...inserted);
      } else if (table === 'trip_stops') {
        localStops.push(...inserted);
      } else if (table === 'stop_activities') {
        localStopActivities.push(...inserted);
      } else if (table === 'community_posts') {
        localPosts.unshift(...inserted);
      } else if (table === 'profiles') {
        localProfiles.unshift(...inserted);
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
        }
      }

      return {
        data: Array.isArray(records) ? inserted : inserted[0],
        error: null,
        select: () => ({
          single: () => Promise.resolve({ data: inserted[0], error: null }),
        }),
      };
    },
    async update(updates: any) {
      if (table === 'trips') {
        localTrips = localTrips.map((t) => (filters.every((f) => f(t)) ? { ...t, ...updates } : t));
      } else if (table === 'trip_stops') {
        localStops = localStops.map((s) => (filters.every((f) => f(s)) ? { ...s, ...updates } : s));
      } else if (table === 'community_posts') {
        localPosts = localPosts.map((p) => (filters.every((f) => f(p)) ? { ...p, ...updates } : p));
      } else if (table === 'profiles') {
        localCurrentUser = { ...(localCurrentUser || mockProfile), ...updates };
        localProfiles = localProfiles.map((p) => (filters.every((f) => f(p)) ? { ...p, ...updates } : p));
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_user', JSON.stringify(localCurrentUser));
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
        }
      }
      return { data: updates, error: null };
    },
    async delete() {
      if (table === 'trips') {
        localTrips = localTrips.filter((t) => !filters.every((f) => f(t)));
      } else if (table === 'trip_stops') {
        localStops = localStops.filter((s) => !filters.every((f) => f(s)));
      } else if (table === 'stop_activities') {
        localStopActivities = localStopActivities.filter((sa) => !filters.every((f) => f(sa)));
      } else if (table === 'community_posts') {
        localPosts = localPosts.filter((p) => !filters.every((f) => f(p)));
      } else if (table === 'profiles') {
        localProfiles = localProfiles.filter((p) => !filters.every((f) => f(p)));
        if (typeof window !== 'undefined') {
          localStorage.setItem('globetrotter_all_users', JSON.stringify(localProfiles));
        }
      }
      return { error: null };
    },
    then(resolve: (val: any) => void) {
      let rawData: any[] = [];

      if (table === 'cities') rawData = [...mockCities];
      else if (table === 'activities') rawData = [...mockActivities];
      else if (table === 'trips') {
        rawData = localTrips.map((t) => {
          const stopsCount = localStops.filter((s) => s.trip_id === t.id).length;
          return {
            ...t,
            trip_stops: [{ count: stopsCount }],
          };
        });
      } else if (table === 'trip_stops') {
        rawData = localStops.map((s) => {
          const city = mockCities.find((c) => c.id === s.city_id);
          const stopActs = localStopActivities
            .filter((sa) => sa.stop_id === s.id)
            .map((sa) => ({
              ...sa,
              activity: mockActivities.find((a) => a.id === sa.activity_id),
            }));
          return {
            ...s,
            city,
            stop_activities: stopActs,
          };
        });
      } else if (table === 'stop_activities') {
        rawData = localStopActivities.map((sa) => ({
          ...sa,
          activity: mockActivities.find((a) => a.id === sa.activity_id),
        }));
      } else if (table === 'community_posts') {
        rawData = localPosts.map((p) => ({
          ...p,
          profile: localProfiles.find(u => u.id === p.user_id) || localCurrentUser || mockProfile,
          trip: localTrips.find((t) => t.id === p.trip_id),
        }));
      } else if (table === 'profiles') {
        rawData = [...localProfiles];
      }

      // Apply filters
      let result = rawData.filter((item) => filters.every((fn) => fn(item)));

      // Count
      const count = result.length;

      // Sort
      if (sortFn) {
        result.sort(sortFn);
      }

      // Limit
      if (limitCount !== null) {
        result = result.slice(0, limitCount);
      }

      // Single
      if (isSingle) {
        resolve({ data: result[0] || null, error: null, count });
        return;
      }

      resolve({ data: result, error: null, count });
    },
  };

  return builder;
}
