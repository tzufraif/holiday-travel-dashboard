import { useMemo } from 'react';
import surveyRaw from '../data/survey.json';
import type { SurveyRow } from '../data/types';

const surveyData: SurveyRow[] = surveyRaw as SurveyRow[];

export function useSurveyData() {
  return useMemo(() => surveyData, []);
}

export function useTravelers() {
  const data = useSurveyData();
  return useMemo(() => data.filter(r => r.traveledAbroad), [data]);
}
