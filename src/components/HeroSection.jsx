import { ArrowDown, Play } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

const HERO_METRICS = [
  {
    label: 'SEQUENCE LENGTH',
    value: '240',
    sub: 'Sequential JPG Frames',
  },
  {
    label: 'NATIVE RESOLUTION',
    value: '1080p',
    sub: '1920 × 1080 Cinema 16:9',
  },
  {
    label: 'BUILD STAGES',
    value: '05',
    sub: 'Excavation to Completion',
  },
  {
    label: 'SPEED RANGE',
    value: '0.5x–4x',
    sub: 'Frame-Accurate Stepping',
  },
];

export function HeroSection({ onStartPlayback }) {
  const [heroRef, heroVisible] = useRevealOnScroll({ immediate: true });

  const handleWatchNow = () => {
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onStartPlayback();
  };

  return (
    <section id="top" className="hero-section">
      <div className="hero-glow" aria-hidden="true" />
      <div ref={heroRef} className="container hero-grid">
        <div
          className={`hero-copy reveal-item ${heroVisible ? 'is-visible' : ''}`}
          style={{ '--stagger-index': 0 }}
        >
          <div className="eyebrow">
            <span className="eyebrow-bar" aria-hidden="true" />
            <span>STRUCTURAL MONITORING ARCHIVE</span>
          </div>

          <h1 className="hero-title">
            From Bare Earth to <span className="text-gradient">Skyline Precision</span>
          </h1>

          <p className="hero-subtitle">
            Explore the complete 240-frame Full HD construction timelapse in an interactive
            cinema studio. Scrub through every structural milestone, inspect individual frames,
            and control playback up to 4x speed.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn btn-primary" onClick={handleWatchNow}>
              <Play size={17} fill="currentColor" aria-hidden="true" />
              <span>Launch Timelapse</span>
            </button>

            <a href="#phases" className="btn btn-secondary">
              <span>Explore Phases</span>
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-metrics" aria-label="Project Summary">
          {HERO_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className={`metric-card reveal-item ${heroVisible ? 'is-visible' : ''}`}
              style={{ '--stagger-index': idx + 1 }}
            >
              <span className="metric-label">{metric.label}</span>
              <strong className="metric-value mono">{metric.value}</strong>
              <span className="metric-sub">{metric.sub}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
