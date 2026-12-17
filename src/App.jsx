import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';
import { useRevealOnScroll } from './hooks/useRevealOnScroll';
import { useScrollFrames } from './hooks/useScrollFrames';
import { CONSTRUCTION_PHASES, getFrameUrl, TOTAL_FRAMES } from './utils/frames';

export default function App() {
  const [selectedPhaseId, setSelectedPhaseId] = useState(CONSTRUCTION_PHASES[0].id);
  const canvasRef = useRef(null);
  const lastDrawnFrameRef = useRef(-1);
  const desiredFrameRef = useRef(0);
  const [studioHeaderRef, studioHeaderVisible] = useRevealOnScroll();

  const drawFrameToCanvas = useCallback((img) => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const targetW = img.naturalWidth || 1920;
    const targetH = img.naturalHeight || 1080;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }, []);

  const handleFrameDecoded = useCallback(
    (decodedIndex, img) => {
      if (decodedIndex === desiredFrameRef.current || lastDrawnFrameRef.current === -1) {
        drawFrameToCanvas(img);
        lastDrawnFrameRef.current = decodedIndex;
      }
    },
    [drawFrameToCanvas]
  );

  const { getImage, getNearestImage, prioritizeAround } = useScrollFrames(handleFrameDecoded);

  // Scroll-controlled bidirectional video scrubbing (forward on scroll down, reverse on scroll up, pause on stop)
  useEffect(() => {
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

    const renderForProgress = (progress) => {
      const frameIndex = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(progress * (TOTAL_FRAMES - 1)))
      );
      desiredFrameRef.current = frameIndex;

      if (frameIndex === lastDrawnFrameRef.current) return;

      const exactImg = getImage(frameIndex);
      if (exactImg) {
        drawFrameToCanvas(exactImg);
        lastDrawnFrameRef.current = frameIndex;
        return;
      }

      prioritizeAround(frameIndex);
      const nearestImg = getNearestImage(frameIndex);
      if (nearestImg) {
        drawFrameToCanvas(nearestImg);
      }
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.00025) {
        currentProgress = targetProgress;
        renderForProgress(currentProgress);
        rafId = 0;
        return;
      }

      currentProgress += diff * 0.2;
      renderForProgress(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = getScrollProgress();
      if (prefersReducedMotion) {
        currentProgress = targetProgress;
        renderForProgress(currentProgress);
        return;
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    targetProgress = getScrollProgress();
    currentProgress = targetProgress;
    renderForProgress(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [drawFrameToCanvas, getImage, getNearestImage, prioritizeAround]);

  return (
    <div className="app-root">
      <div className="global-parallax-bg" aria-hidden="true">
        <img
          className="global-scroll-poster"
          src={getFrameUrl(0)}
          alt=""
          fetchPriority="high"
        />
        <canvas
          ref={canvasRef}
          width={1920}
          height={1080}
          className="global-scroll-canvas"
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
