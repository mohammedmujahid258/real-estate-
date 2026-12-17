import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

function getHeroImageUrl() {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}images/apex-tower-hero.jpg`;
}

export function HeroSection() {
  const [heroRef, heroVisible] = useRevealOnScroll({ immediate: true });
  const bgImgRef = useRef(null);
  const sectionRef = useRef(null);

  // Subtle scroll-linked movement for the hero architectural photograph
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const img = bgImgRef.current;
      const section = sectionRef.current;
      if (!img || !section) return;

      const rect = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      const shiftY = (progress * 36).toFixed(2);
      img.style.setProperty('--hero-scroll-y', `${shiftY}px`);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleExploreProject = () => {
    const studioEl = document.getElementById('studio');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section ref={sectionRef} id="top" className="hero-section">
      <div className={`hero-media ${heroVisible ? 'is-visible' : ''}`} aria-hidden="true">
        <img
          ref={bgImgRef}
          src={getHeroImageUrl()}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="hero-skyscraper-img"
        />
        <div className="hero-scrim" />
      </div>

      <div ref={heroRef} className="container hero-inner">
        <div className="hero-content">
          <p
            className={`hero-kicker reveal-item ${heroVisible ? 'is-visible' : ''}`}
            style={{ '--stagger-index': 0 }}
          >
            APEX TOWER
          </p>

          <h1
            className={`hero-title reveal-item ${heroVisible ? 'is-visible' : ''}`}
            style={{ '--stagger-index': 1 }}
          >
            Monumental Form on the Waterfront
          </h1>

          <p
            className={`hero-subtitle reveal-item ${heroVisible ? 'is-visible' : ''}`}
            style={{ '--stagger-index': 2 }}
          >
            Precision glass-and-steel architecture rising above the harbor—crafted with warm
            bronze detailing, expansive residences, and timeless skyline presence.
          </p>

          <div
            className={`hero-cta-row reveal-item ${heroVisible ? 'is-visible' : ''}`}
            style={{ '--stagger-index': 3 }}
          >
            <button type="button" className="btn hero-cta-btn" onClick={handleExploreProject}>
              <span>Explore the Project</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
