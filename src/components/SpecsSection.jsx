import { Film, Gauge, Keyboard, Layers } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

const SPECS = [
  {
    icon: Film,
    title: 'Full HD Frame Sequence',
    value: '1920 x 1080 JPG',
    detail: '240 sequential captures rendered onto a hardware-accelerated 16:9 canvas.',
  },
  {
    icon: Gauge,
    title: 'Multi-Speed Engine',
    value: '0.5x / 1x / 2x / 4x',
    detail: 'Precision requestAnimationFrame timing from 12 FPS slow inspection to 96 FPS.',
  },
  {
    icon: Layers,
    title: 'Priority Preloading',
    value: 'Lookahead Buffer',
    detail: 'Concurrent background decoding with instant priority shifting on timeline scrub.',
  },
  {
    icon: Keyboard,
    title: 'Studio Shortcuts',
    value: 'Space / Arrows / F',
    detail: 'Play/pause with Space, step single frames with Left/Right, and toggle Fullscreen.',
  },
];

export function SpecsSection() {
  const [headerRef, headerVisible] = useRevealOnScroll({ threshold: 0.15 });
  const [gridRef, gridVisible] = useRevealOnScroll({ threshold: 0.12 });

  return (
    <section id="specs" className="specs-section">
      <div className="container">
        <div
          ref={headerRef}
          className={`section-header reveal-item ${headerVisible ? 'is-visible' : ''}`}
        >
          <div>
            <span className="section-kicker">TECHNICAL ARCHITECTURE</span>
            <h2 className="section-title">Studio Capabilities</h2>
          </div>
          <p className="section-desc">
            Engineered for zero-flicker frame playback, responsive scrubbing, and instant milestone navigation.
          </p>
        </div>

        <div ref={gridRef} className="specs-grid">
          {SPECS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`spec-card reveal-item ${gridVisible ? 'is-visible' : ''}`}
                style={{ '--stagger-index': idx }}
              >
                <div className="spec-icon-wrap" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <span className="spec-title">{item.title}</span>
                <strong className="spec-value mono">{item.value}</strong>
                <p className="spec-detail">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
