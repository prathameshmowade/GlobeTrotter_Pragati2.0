import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import {
  mockProfile,
  mockCities,
  mockActivities,
  mockTrips,
  mockStops,
  mockStopActivities,
  mockCommunityPosts,
} from '@/lib/data/mock-db';

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && !url.includes('your-project.supabase.co') && url.startsWith('https://');
};

export async function createClient(): Promise<any> {
  const cookieStore = await cookies();

  if (isSupabaseConfigured()) {
    try {
      return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll() {
              return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
              try {
                cookiesToSet.forEach(({ name, value, options }) =>
                  cookieStore.set(name, value, options)
                );
              } catch {}
            },
          },
        }
      );
    } catch {}
  }

  // Fallback server client with mock data
  return {
    auth: {
      async getUser() {
        const hasSession = cookieStore.get('globetrotter_session');
        if (hasSession?.value === 'true') {
          return { data: { user: { id: mockProfile.id, email: mockProfile.email } }, error: null };
        }
        return { data: { user: null }, error: null };
      },
    },
    from(table: string) {
      return createServerQueryBuilder(table);
    },
  };
}

function createServerQueryBuilder(table: string) {
  let filters: Array<(item: any) => boolean> = [];
  let sortFn: ((a: any, b: any) => number) | null = null;
  let isSingle = false;

  const builder: any = {
    select(fields = '*', options?: { count?: string; head?: boolean }) {
      return builder;
    },
    eq(field: string, value: any) {
      filters.push((item) => item[field] === value);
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
    single() {
      isSingle = true;
      return builder;
    },
    insert(records: any) {
      return Promise.resolve({ data: records, error: null });
    },
    then(resolve: (val: any) => void) {
      let rawData: any[] = [];
      if (table === 'cities') rawData = [...mockCities];
      else if (table === 'activities') rawData = [...mockActivities];
      else if (table === 'trips') {
        rawData = mockTrips.map((t) => ({
          ...t,
          profile: mockProfile,
        }));
      } else if (table === 'trip_stops') {
        rawData = mockStops.map((s) => ({
          ...s,
          city: mockCities.find((c) => c.id === s.city_id),
          stop_activities: mockStopActivities
            .filter((sa) => sa.stop_id === s.id)
            .map((sa) => ({
              ...sa,
              activity: mockActivities.find((a) => a.id === sa.activity_id),
            })),
        }));
      }

      let result = rawData.filter((item) => filters.every((fn) => fn(item)));
      if (sortFn) result.sort(sortFn);

      if (isSingle) {
        resolve({ data: result[0] || null, error: null, count: result.length });
      } else {
        resolve({ data: result, error: null, count: result.length });
      }
    },
  };

  return builder;
}
