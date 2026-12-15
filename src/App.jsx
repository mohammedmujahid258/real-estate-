import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TimelapsePlayer } from './components/TimelapsePlayer';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { useFramePreloader } from './hooks/useFramePreloader';

export default function App() {
  const preloader = useFramePreloader();
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(true);

  const handleSelectPhaseFrame = (frameIndex) => {
    setIsPlaying(false);
    preloader.prioritizeFrame(frameIndex);
    setCurrentFrame(frameIndex);
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="app-root">
      <Navbar
        progressPercent={preloader.progressPercent}
        isComplete={preloader.loadedCount === preloader.totalFrames}
      />

      <main>
        <HeroSection onStartPlayback={() => setIsPlaying(true)} />

        <section id="studio" className="studio-section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="section-kicker">INTERACTIVE VIEWPORT</span>
                <h2 className="section-title">Construction Timelapse Studio</h2>
              </div>
              <p className="section-desc">
                Click viewport or press <kbd className="kbd">Space</kbd> to play/pause,{' '}
                <kbd className="kbd">&larr;</kbd> <kbd className="kbd">&rarr;</kbd> to step frames,{' '}
                <kbd className="kbd">F</kbd> for fullscreen.
              </p>
            </div>

            <TimelapsePlayer
              currentFrame={currentFrame}
              setCurrentFrame={setCurrentFrame}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              speed={speed}
              setSpeed={setSpeed}
              isLooping={isLooping}
              setIsLooping={setIsLooping}
              preloader={preloader}
            />

            <TelemetryDashboard
              currentFrame={currentFrame}
              speed={speed}
              isPlaying={isPlaying}
              preloader={preloader}
              onSelectPhaseFrame={handleSelectPhaseFrame}
            />
          </div>
        </section>

        <SpecsSection />
      </main>

      <Footer />
    </div>
  );
}
