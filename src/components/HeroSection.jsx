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
  const sectionRef = useRef(null);
  const mediaRef = useRef(null);
  const bgImgRef = useRef(null);
  const contentRef = useRef(null);

  // Scroll-synchronized hero exit (scroll down -> exit, stop -> hold, scroll up -> return)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = 0;

    const applyScrollExit = () => {
      rafId = 0;
      const section = sectionRef.current;
      const media = mediaRef.current;
      const img = bgImgRef.current;
      const content = contentRef.current;
      if (!section || !media || !img || !content) return;

      const heroHeight = Math.max(1, section.offsetHeight);
      const scrollY = Math.max(0, window.scrollY);
      const progress = Math.min(1, scrollY / (heroHeight * 0.85));

      const isScrolling = scrollY > 2;
      section.classList.toggle('is-scroll-active', isScrolling);

      if (!isScrolling) {
        media.style.opacity = '';
        img.style.transform = '';
        content.style.opacity = '';
        content.style.transform = '';
        return;
      }

      const contentOpacity = Math.max(0, 1 - progress * 1.25);
      const contentShiftY = -(progress * 48);
      const mediaOpacity = Math.max(0, 1 - progress * 0.95);
      const mediaShiftY = -(progress * 26);
      const mediaScale = 1.02 + progress * 0.03;

      content.style.opacity = contentOpacity.toFixed(4);
      content.style.transform = `translate3d(0, ${contentShiftY.toFixed(2)}px, 0)`;
      media.style.opacity = mediaOpacity.toFixed(4);
      img.style.transform = `translate3d(0, ${mediaShiftY.toFixed(2)}px, 0) scale(${mediaScale.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(applyScrollExit);
      }
    };

    applyScrollExit();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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
      <div
        ref={mediaRef}
        className={`hero-media ${heroVisible ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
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
        <div ref={contentRef} className="hero-content">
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
