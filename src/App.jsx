import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import { CONSTRUCTION_PHASES, getFrameUrl } from './utils/frames';

function getGlobalVideoUrl() {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}videos/construction-timelapse.mp4`;
}

export default function App() {
  const [selectedPhaseId, setSelectedPhaseId] = useState(CONSTRUCTION_PHASES[0].id);
  const videoBgRef = useRef(null);
  const [studioHeaderRef, studioHeaderVisible] = useRevealOnScroll();

  // Subtle GPU-composited background depth synchronized with page scroll
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;
    const updateScrollShift = () => {
      rafId = 0;
      const el = videoBgRef.current;
      if (!el) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const shiftPx = (-16 * progress).toFixed(2);
      el.style.setProperty('--bg-scroll-y', `${shiftPx}px`);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollShift);
      }
    };

    updateScrollShift();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="app-root">
      <div ref={videoBgRef} className="global-video-bg" aria-hidden="true">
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
            <div
              ref={studioHeaderRef}
              className={`section-header reveal-item ${studioHeaderVisible ? 'is-visible' : ''}`}
            >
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
