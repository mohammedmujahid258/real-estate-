import { ArrowDown, Play } from 'lucide-react';
import { getFrameUrl } from '../utils/frames';

function getHeroVideoUrl() {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}videos/construction-timelapse.mp4`;
}

export function HeroSection({ onStartPlayback }) {
  const handleWatchNow = () => {
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onStartPlayback();
  };

  return (
    <section id="top" className="hero-section">
      <div className="hero-video-wrap" aria-hidden="true">
        <video
          className="hero-bg-video"
          src={getHeroVideoUrl()}
          poster={getFrameUrl(0)}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
        />
        <div className="hero-video-overlay" />
      </div>

      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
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
          <div className="metric-card">
            <span className="metric-label">SEQUENCE LENGTH</span>
            <strong className="metric-value mono">240</strong>
            <span className="metric-sub">Sequential JPG Frames</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">NATIVE RESOLUTION</span>
            <strong className="metric-value mono">1080p</strong>
            <span className="metric-sub">1920 &times; 1080 Cinema 16:9</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">BUILD STAGES</span>
            <strong className="metric-value mono">05</strong>
            <span className="metric-sub">Excavation to Completion</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">SPEED RANGE</span>
            <strong className="metric-value mono">0.5x–4x</strong>
            <span className="metric-sub">Frame-Accurate Stepping</span>
          </div>
        </div>
      </div>
    </section>
  );
}
