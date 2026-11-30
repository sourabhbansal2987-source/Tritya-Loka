import React from 'react';
import { useAppStore } from './store/useAppStore';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './components/views/DashboardView';
import { ScanSpaceView } from './components/views/ScanSpaceView';
import { DigitalTwinView } from './components/views/DigitalTwinView';
import { NavigationPlannerView } from './components/views/NavigationPlannerView';
import { ExploreView } from './components/views/ExploreView';
import { AiAssistantView } from './components/views/AiAssistantView';
import { SpatialIntelligenceView } from './components/views/SpatialIntelligenceView';
import { ArNavigationModal } from './components/views/ArNavigationModal';
import { TechSpecsDrawer } from './components/common/TechSpecsDrawer';
import { MobileBottomNav } from './components/layout/MobileBottomNav';

export const App: React.FC = () => {
  const { activeSection } = useAppStore();

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'twin':
        return <DigitalTwinView />;
      case 'navigation':
        return <NavigationPlannerView />;
      case 'explore':
        return <ExploreView />;
      case 'intelligence':
        return <SpatialIntelligenceView />;
      case 'assistant':
        return <AiAssistantView />;
      case 'scan':
        return <ScanSpaceView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-slate-100 font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {renderActiveSection()}
        </main>

        <MobileBottomNav />
      </div>

      <ArNavigationModal />
      <TechSpecsDrawer />
    </div>
  );
};

export default App;
