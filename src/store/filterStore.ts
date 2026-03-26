import { create } from 'zustand';

export interface FilterState {
  // Demographics
  ageGroups: string[];
  genders: string[];
  income: string[];
  education: string[];
  maritalStatus: string[];
  religion: string[];
  cities: string[];
  traveledAbroad: boolean | null;

  // Travel habits
  companions: string[];
  frequency: string[];
  travelMonth: string[];
  duration: string[];
  destination: string[];

  // Booking behavior
  flightBooking: string[];
  hotelBooking: string[];
  dilemma: string[];
  decisionMaker: string[];

  setFilter: <K extends keyof Omit<FilterState, 'setFilter' | 'clearAll' | 'activeFilterCount'>>(
    key: K,
    value: FilterState[K]
  ) => void;
  clearAll: () => void;
  activeFilterCount: () => number;
}

const ARRAY_KEYS = [
  'ageGroups', 'genders', 'income', 'education', 'maritalStatus', 'religion',
  'cities', 'companions', 'frequency', 'travelMonth', 'duration', 'destination',
  'flightBooking', 'hotelBooking', 'dilemma', 'decisionMaker',
] as const;

const initialFilters = {
  ageGroups: [] as string[],
  genders: [] as string[],
  income: [] as string[],
  education: [] as string[],
  maritalStatus: [] as string[],
  religion: [] as string[],
  cities: [] as string[],
  traveledAbroad: null as boolean | null,
  companions: [] as string[],
  frequency: [] as string[],
  travelMonth: [] as string[],
  duration: [] as string[],
  destination: [] as string[],
  flightBooking: [] as string[],
  hotelBooking: [] as string[],
  dilemma: [] as string[],
  decisionMaker: [] as string[],
};

export const useFilterStore = create<FilterState>((set, get) => ({
  ...initialFilters,

  setFilter: (key, value) => set({ [key]: value }),

  clearAll: () => set(initialFilters),

  activeFilterCount: () => {
    const s = get();
    let count = 0;
    for (const key of ARRAY_KEYS) {
      if ((s[key] as string[]).length) count++;
    }
    if (s.traveledAbroad !== null) count++;
    return count;
  },
}));
