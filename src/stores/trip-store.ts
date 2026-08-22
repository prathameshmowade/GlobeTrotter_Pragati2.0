import { create } from 'zustand';
import type { Trip, TripStop, StopActivity, TripFilters } from '@/types';

interface TripState {
  // Current trip being viewed/edited
  currentTrip: Trip | null;
  currentStops: TripStop[];
  currentActivities: Record<string, StopActivity[]>; // keyed by stop_id
  
  // Trip list
  trips: Trip[];
  filters: TripFilters;
  isLoading: boolean;
  
  // Actions
  setCurrentTrip: (trip: Trip | null) => void;
  setCurrentStops: (stops: TripStop[]) => void;
  setStopActivities: (stopId: string, activities: StopActivity[]) => void;
  setTrips: (trips: Trip[]) => void;
  setFilters: (filters: Partial<TripFilters>) => void;
  setLoading: (loading: boolean) => void;
  
  addStop: (stop: TripStop) => void;
  removeStop: (stopId: string) => void;
  updateStop: (stopId: string, data: Partial<TripStop>) => void;
  reorderStops: (stops: TripStop[]) => void;
  
  addActivity: (stopId: string, activity: StopActivity) => void;
  removeActivity: (stopId: string, activityId: string) => void;
  
  reset: () => void;
}

const initialState = {
  currentTrip: null,
  currentStops: [],
  currentActivities: {},
  trips: [],
  filters: { status: 'all' as const, sortBy: 'date' as const, sortOrder: 'desc' as const },
  isLoading: false,
};

export const useTripStore = create<TripState>((set) => ({
  ...initialState,
  
  setCurrentTrip: (trip) => set({ currentTrip: trip }),
  setCurrentStops: (stops) => set({ currentStops: stops }),
  setStopActivities: (stopId, activities) =>
    set((state) => ({
      currentActivities: { ...state.currentActivities, [stopId]: activities },
    })),
  setTrips: (trips) => set({ trips }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  setLoading: (isLoading) => set({ isLoading }),
  
  addStop: (stop) =>
    set((state) => ({ currentStops: [...state.currentStops, stop] })),
  removeStop: (stopId) =>
    set((state) => ({
      currentStops: state.currentStops.filter((s) => s.id !== stopId),
      currentActivities: Object.fromEntries(
        Object.entries(state.currentActivities).filter(([key]) => key !== stopId)
      ),
    })),
  updateStop: (stopId, data) =>
    set((state) => ({
      currentStops: state.currentStops.map((s) =>
        s.id === stopId ? { ...s, ...data } : s
      ),
    })),
  reorderStops: (stops) => set({ currentStops: stops }),
  
  addActivity: (stopId, activity) =>
    set((state) => ({
      currentActivities: {
        ...state.currentActivities,
        [stopId]: [...(state.currentActivities[stopId] || []), activity],
      },
    })),
  removeActivity: (stopId, activityId) =>
    set((state) => ({
      currentActivities: {
        ...state.currentActivities,
        [stopId]: (state.currentActivities[stopId] || []).filter(
          (a) => a.id !== activityId
        ),
      },
    })),
  
  reset: () => set(initialState),
}));
