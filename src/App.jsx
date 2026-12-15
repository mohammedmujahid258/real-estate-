import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { CONSTRUCTION_PHASES } from './utils/frames';

export default function App() {
  const [selectedPhaseId, setSelectedPhaseId] = useState(CONSTRUCTION_PHASES[0].id);

  return (
    <div className="app-root">
      <Navbar progressPercent={100} isComplete={true} />

      <main>
        <HeroSection onStartPlayback={() => {}} />

        <section id="studio" className="studio-section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">PROJECT ARCHIVE</span>
                <h2 className="section-title">Construction Progress Overview</h2>
              </div>
              <p className="section-desc">
                Documented structural milestones from site excavation to exterior completion.
              </p>
            </div>

            <TelemetryDashboard
              selectedPhaseId={selectedPhaseId}
              onSelectPhase={setSelectedPhaseId}
            />
          </div>
        </section>

        <SpecsSection />
      </main>

      <Footer />
    </div>
  );
}
