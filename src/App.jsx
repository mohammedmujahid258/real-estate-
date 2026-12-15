import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { CONSTRUCTION_PHASES, getFrameUrl } from './utils/frames';

function getGlobalVideoUrl() {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}videos/construction-timelapse.mp4`;
}

export default function App() {
  const [selectedPhaseId, setSelectedPhaseId] = useState(CONSTRUCTION_PHASES[0].id);

  return (
    <div className="app-root">
      <div className="global-video-bg" aria-hidden="true">
        <video
          className="global-bg-video"
          src={getGlobalVideoUrl()}
          poster={getFrameUrl(0)}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
        />
        <div className="global-video-overlay" />
      </div>

      <Navbar progressPercent={100} isComplete={true} />

      <main className="page-content">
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
