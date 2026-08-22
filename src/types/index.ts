// ============================================
// GlobeTrotter — TypeScript Type Definitions
// ============================================

// ---------- Database Row Types ----------

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  avatar_url: string | null;
  additional_info: string | null;
  preferences: Record<string, unknown> | null;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Trip {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  cover_url: string | null;
  is_public: boolean;
  share_slug: string | null;
  total_budget: number | null;
  status: 'draft' | 'upcoming' | 'ongoing' | 'completed';
  created_at: string;
  updated_at: string;
  // Joined fields
  profile?: Profile;
  trip_stops?: TripStop[];
  stop_count?: number;
}

export interface City {
  id: string;
  name: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  cost_index: number; // 1-5 scale
  popularity: number; // 1-100
  image_url: string;
  description: string;
  created_at: string;
}

export interface Activity {
  id: string;
  city_id: string;
  name: string;
  description: string;
  category: ActivityCategory;
  duration_hours: number;
  avg_cost: number;
  image_url: string;
  rating: number;
  created_at: string;
  // Joined fields
  city?: City;
}

export type ActivityCategory =
  | 'sightseeing'
  | 'food'
  | 'adventure'
  | 'culture'
  | 'nightlife'
  | 'shopping'
  | 'nature'
  | 'relaxation'
  | 'transport'
  | 'accommodation';

export interface TripStop {
  id: string;
  trip_id: string;
  city_id: string;
  start_date: string;
  end_date: string;
  order_index: number;
  notes: string | null;
  budget: number | null;
  created_at: string;
  // Joined fields
  city?: City;
  stop_activities?: StopActivity[];
}

export interface StopActivity {
  id: string;
  stop_id: string;
  activity_id: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  estimated_cost: number;
  order_index: number;
  notes: string | null;
  created_at: string;
  // Joined fields
  activity?: Activity;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  trip_id: string | null;
  title: string;
  content: string;
  image_url: string | null;
  likes_count: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  profile?: Profile;
  trip?: Trip;
}

// ---------- UI State Types ----------

export interface TripFilters {
  status?: Trip['status'] | 'all';
  search?: string;
  sortBy?: 'date' | 'name' | 'budget';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchFilters {
  query: string;
  region?: string;
  country?: string;
  category?: ActivityCategory | 'all';
  costRange?: [number, number];
  sortBy?: 'name' | 'popularity' | 'cost';
  sortOrder?: 'asc' | 'desc';
  groupBy?: 'country' | 'region' | 'category' | 'none';
}

export interface BudgetBreakdown {
  category: string;
  amount: number;
  color: string;
}

export interface DayPlan {
  date: string;
  dayNumber: number;
  city: City;
  activities: StopActivity[];
  totalCost: number;
}

// ---------- Form Types ----------

export interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  additionalInfo: string;
  password: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface CreateTripFormData {
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  coverUrl?: string;
  selectedPlace?: string;
}

export interface TripSectionFormData {
  description: string;
  dateRange: { start: string; end: string };
  budget: number;
  cityId?: string;
}
