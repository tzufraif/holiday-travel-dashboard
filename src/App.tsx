import { useState } from 'react';
import { useSurveyData } from './hooks/useSurveyData';
import { useFilteredData } from './hooks/useFilteredData';
import { Hero } from './components/layout/Hero';
import { StatsStrip } from './components/layout/StatsStrip';
import { FilterBar } from './components/layout/FilterBar';
import { TabNav } from './components/layout/TabNav';
import { Footer } from './components/layout/Footer';
import { Demographics } from './components/sections/Demographics';
import { TravelHabits } from './components/sections/TravelHabits';
import { BookingBehavior } from './components/sections/BookingBehavior';
import { CrossAnalysis } from './components/sections/CrossAnalysis';
import { AdvancedAnalysis } from './components/sections/AdvancedAnalysis';
import { KeyFindings } from './components/sections/KeyFindings';
import { TargetPersonas } from './components/sections/TargetPersonas';
import { DeepDive } from './components/sections/DeepDive';
import { NonTravelerProfile } from './components/sections/NonTravelerProfile';
import { ChatDrawer } from './components/chat/ChatDrawer';

export default function App() {
  const allData = useSurveyData();
  const filteredData = useFilteredData();
  const [activeTab, setActiveTab] = useState<'main' | 'deepDive' | 'nonTravelers'>('main');

  return (
    <>
      <Hero totalRespondents={allData.length} />
      <StatsStrip data={filteredData} totalCount={allData.length} />
      <FilterBar filteredCount={filteredData.length} totalCount={allData.length} />
      <TabNav activeTab={activeTab} onChange={setActiveTab} />

      <div className="container">
        {activeTab === 'main' && (
          <>
            <Demographics data={filteredData} />
            <div className="section-divider" />
            <TravelHabits data={filteredData} />
            <div className="section-divider" />
            <BookingBehavior data={filteredData} />
            <div className="section-divider" />
            <CrossAnalysis data={filteredData} />
            <div className="section-divider" />
            <AdvancedAnalysis data={filteredData} />
            <div className="section-divider" />
            <KeyFindings />
            <div className="section-divider" />
            <TargetPersonas />
          </>
        )}
        {activeTab === 'deepDive' && (
          <DeepDive data={filteredData} />
        )}
        {activeTab === 'nonTravelers' && (
          <NonTravelerProfile data={filteredData} />
        )}
      </div>

      <Footer totalRespondents={allData.length} />
      <ChatDrawer />
    </>
  );
}
