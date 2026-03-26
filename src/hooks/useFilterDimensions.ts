import { useMemo } from 'react';
import { useSurveyData } from './useSurveyData';
import { topN } from '../utils/dataTransform';
import { AGE_GROUPS, INCOME_LEVELS } from '../utils/chartHelpers';

export interface FilterDimension {
  key: string;
  labelKey: string;       // i18n key for the label (under filter.chipLabels)
  options: string[];
  color: string;
  group: 'demographics' | 'travel' | 'booking';
}

const STATIC_DIMENSIONS: Omit<FilterDimension, 'options'>[] = [
  // Demographics
  { key: 'ageGroups',     labelKey: 'ageGroups',     color: 'var(--blue)',   group: 'demographics' },
  { key: 'genders',       labelKey: 'genders',       color: 'var(--violet)', group: 'demographics' },
  { key: 'income',        labelKey: 'income',        color: 'var(--coral)',  group: 'demographics' },
  { key: 'education',     labelKey: 'education',     color: 'var(--teal)',   group: 'demographics' },
  { key: 'maritalStatus', labelKey: 'maritalStatus', color: 'var(--rose)',   group: 'demographics' },
  { key: 'religion',      labelKey: 'religion',      color: 'var(--blue)',   group: 'demographics' },
  { key: 'cities',        labelKey: 'cities',        color: 'var(--green)',  group: 'demographics' },
  // Travel
  { key: 'frequency',     labelKey: 'frequency',     color: 'var(--blue)',   group: 'travel' },
  { key: 'travelMonth',   labelKey: 'travelMonth',   color: 'var(--coral)',  group: 'travel' },
  { key: 'duration',      labelKey: 'duration',      color: 'var(--violet)', group: 'travel' },
  { key: 'companions',    labelKey: 'companions',    color: 'var(--rose)',   group: 'travel' },
  { key: 'destination',   labelKey: 'destination',   color: 'var(--teal)',   group: 'travel' },
  // Booking
  { key: 'flightBooking', labelKey: 'flightBooking', color: 'var(--teal)',   group: 'booking' },
  { key: 'hotelBooking',  labelKey: 'hotelBooking',  color: 'var(--coral)',  group: 'booking' },
  { key: 'dilemma',       labelKey: 'dilemma',       color: 'var(--green)',  group: 'booking' },
  { key: 'decisionMaker', labelKey: 'decisionMaker', color: 'var(--blue)',   group: 'booking' },
];

const STATIC_OPTIONS: Record<string, readonly string[]> = {
  ageGroups:     AGE_GROUPS,
  genders:       ['Male', 'Female'],
  income:        INCOME_LEVELS,
  education:     ['BA/BSc', 'Post-HS', 'Full HS', 'MA+', 'Other'],
  maritalStatus: ['Married', 'Single', 'Divorced', 'Other'],
  religion:      ['Jewish', 'Arab'],
  frequency:     ['< Once/yr', 'Once/yr', 'Twice/yr', '3 times/yr', '4+ times/yr'],
  travelMonth:   ['Jan-Feb', 'Mar-Apr', 'May-Jun', 'Jul-Aug', 'Sep-Oct', 'Nov-Dec'],
  duration:      ['2-3 nights', '4-5 nights', '6-7 nights', '8+ nights'],
  companions:    ['Couple', 'Family w/ kids', 'Friends', 'Other', 'Solo'],
  flightBooking: ['Airline Website', 'Comparison Sites', 'Travel Agency', 'Other'],
  hotelBooking:  ['Comparison Sites', 'Hotel Website', 'Package Deal', 'Travel Agency', 'Airbnb', 'Other'],
  dilemma:       ['Choosing Hotel', 'Choosing Flight', 'Comparing Options', 'No Major Dilemma', 'Choosing Dest.', 'Payment', 'Cancellation Terms'],
  decisionMaker: ['Together', 'Myself', 'Spouse', 'Friends', 'Other'],
};

export function useFilterDimensions(): FilterDimension[] {
  const allData = useSurveyData();

  const topCities = useMemo(
    () => topN(allData, 'city', 15).map(c => c.name),
    [allData],
  );

  const topDestinations = useMemo(
    () => topN(allData.filter(r => r.traveledAbroad), 'destination', 20).map(d => d.name),
    [allData],
  );

  return useMemo(() =>
    STATIC_DIMENSIONS.map(dim => ({
      ...dim,
      options: dim.key === 'cities'
        ? topCities
        : dim.key === 'destination'
        ? topDestinations
        : [...(STATIC_OPTIONS[dim.key] || [])],
    })),
  [topCities, topDestinations]);
}
