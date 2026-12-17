import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import { CONSTRUCTION_PHASES, getFrameUrl, TOTAL_FRAMES } from './utils/frames';

export default function App() {
  const [selectedPhaseId, setSelectedPhaseId] = useState(CONSTRUCTION_PHASES[0].id);
  const bgLayerRef = useRef(null);
  const [studioHeaderRef, studioHeaderVisible] = useRevealOnScroll();

  // Smooth lerped scroll-driven parallax for the fixed background layer
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;
    let currentProgress = 0;
    let targetProgress = 0;

    const getScrollProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const applyTransform = (progress) => {
      const el = bgLayerRef.current;
      if (!el) return;
      // Travel smoothly from +4.5% to -4.5% of viewport height + subtle depth zoom
      const translateY = 4.5 - progress * 9;
      const scale = 1.15 - progress * 0.05;
      el.style.transform = `translate3d(0, ${translateY.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0004) {
        currentProgress = targetProgress;
        applyTransform(currentProgress);
        rafId = 0;
        return;
      }

      currentProgress += diff * 0.12;
      applyTransform(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = getScrollProgress();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Initialize immediately without jump
    targetProgress = getScrollProgress();
    currentProgress = targetProgress;
    applyTransform(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="app-root">
      <div className="global-parallax-bg" aria-hidden="true">
        <img
          ref={bgLayerRef}
          className="global-parallax-img"
          src={getFrameUrl(TOTAL_FRAMES - 1)}
          alt=""
          fetchPriority="high"
          decoding="async"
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
