import { useMemo } from 'react';
import { useSurveyData } from './useSurveyData';
import { useFilterStore } from '../store/filterStore';
import type { SurveyRow } from '../data/types';

function matchesArray(filterValues: string[], rowValue: string | null): boolean {
  if (!filterValues.length) return true;
  return rowValue !== null && filterValues.includes(rowValue);
}

export function useFilteredData(): SurveyRow[] {
  const allData = useSurveyData();
  const store = useFilterStore();

  return useMemo(() => {
    return allData.filter(row => {
      // Demographics
      if (!matchesArray(store.ageGroups, row.ageGroup)) return false;
      if (!matchesArray(store.genders, row.gender)) return false;
      if (!matchesArray(store.income, row.income)) return false;
      if (!matchesArray(store.education, row.education)) return false;
      if (!matchesArray(store.maritalStatus, row.maritalStatus)) return false;
      if (!matchesArray(store.religion, row.religion)) return false;
      if (!matchesArray(store.cities, row.city)) return false;
      if (store.traveledAbroad !== null && row.traveledAbroad !== store.traveledAbroad) return false;

      // Travel habits
      if (!matchesArray(store.companions, row.companion)) return false;
      if (!matchesArray(store.frequency, row.frequency)) return false;
      if (!matchesArray(store.travelMonth, row.travelMonth)) return false;
      if (!matchesArray(store.duration, row.duration)) return false;
      if (!matchesArray(store.destination, row.destination)) return false;

      // Booking behavior
      if (!matchesArray(store.flightBooking, row.flightBooking)) return false;
      if (!matchesArray(store.hotelBooking, row.hotelBooking)) return false;
      if (!matchesArray(store.dilemma, row.dilemma)) return false;
      if (!matchesArray(store.decisionMaker, row.decisionMaker)) return false;

      return true;
    });
  }, [allData, store]);
}
