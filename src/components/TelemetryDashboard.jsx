import { useState } from 'react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import {
  CONSTRUCTION_PHASES,
  getFrameUrl,
  TOTAL_FRAMES,
} from '../utils/frames';

export function TelemetryDashboard({ selectedPhaseId, onSelectPhase }) {
  const [telemetryRef, telemetryVisible] = useRevealOnScroll({ threshold: 0.12 });
  const [phasesHeaderRef, phasesHeaderVisible] = useRevealOnScroll({ threshold: 0.15 });
  const [gridRef, cardsVisible] = useRevealOnScroll({ threshold: 0.1 });
  const [settledCards, setSettledCards] = useState(() => new Set());

  const handleCardTransitionEnd = (phaseId, event) => {
    if (event.propertyName !== 'transform') return;
    setSettledCards((prev) => {
      if (prev.has(phaseId)) return prev;
      const next = new Set(prev);
      next.add(phaseId);
      return next;
    });
  };

  const activePhase =
    CONSTRUCTION_PHASES.find((phase) => phase.id === selectedPhaseId) ||
    CONSTRUCTION_PHASES[0];

  const summaryCards = [
    {
      label: 'TOTAL CAPTURES',
      value: TOTAL_FRAMES,
      mono: true,
      foot: 'Sequential site photographs',
    },
    {
      label: 'SELECTED PHASE',
      value: activePhase.shortLabel,
      mono: false,
      foot: `Frames ${activePhase.startFrame + 1}–${activePhase.endFrame + 1}`,
    },
    {
      label: 'ARCHIVE RESOLUTION',
      value: '1920 × 1080',
      mono: true,
      foot: 'Full HD 16:9 aspect ratio',
    },
    {
      label: 'BUILD COMPLETION',
      value: '100%',
      mono: true,
      foot: 'All 5 phases documented',
    },
  ];

  return (
    <>
      {/* Project Archive Summary Strip */}
      <div ref={telemetryRef} className="telemetry-grid" aria-label="Project Archive Summary">
        {summaryCards.map((card, idx) => (
          <div
            key={card.label}
            className={`telemetry-card reveal-item ${telemetryVisible ? 'is-visible' : ''}`}
            style={{ '--stagger-index': idx }}
          >
            <span className="telemetry-label">{card.label}</span>
            <div className={`telemetry-value ${card.mono ? 'mono' : ''}`}>{card.value}</div>
            <span className="telemetry-foot">{card.foot}</span>
          </div>
        ))}
      </div>

      {/* Construction Phases Grid */}
      <section id="phases" className="phases-section">
        <div
          ref={phasesHeaderRef}
          className={`section-header reveal-item ${phasesHeaderVisible ? 'is-visible' : ''}`}
        >
          <div>
            <span className="section-kicker">MILESTONE CHAPTERS</span>
            <h2 className="section-title">Construction Build Phases</h2>
          </div>
          <p className="section-desc">
            Inspect each documented stage of the building from initial excavation to topping out.
          </p>
        </div>

        <div ref={gridRef} className="phases-grid">
          {CONSTRUCTION_PHASES.map((phase, idx) => {
            const isCurrent = phase.id === activePhase.id;
            const isSettled = settledCards.has(phase.id);
            const previewFrame = Math.min(phase.startFrame + 12, phase.endFrame);
            return (
              <button
                key={phase.id}
                type="button"
                className={`phase-card reveal-item ${isCurrent ? 'is-current' : ''} ${
                  cardsVisible ? 'is-visible' : ''
                } ${isSettled ? 'is-settled' : ''}`}
                style={{ '--stagger-index': idx }}
                onTransitionEnd={(e) => handleCardTransitionEnd(phase.id, e)}
                onClick={() => onSelectPhase(phase.id)}
              >
                <div className="phase-thumb-wrap">
                  <img
                    src={getFrameUrl(previewFrame)}
                    alt={`${phase.label} preview frame`}
                    loading="lazy"
                    width={1920}
                    height={1080}
                    className="phase-thumb"
                  />
                  <span className="phase-index mono">0{idx + 1}</span>
                </div>

                <div className="phase-body">
                  <div className="phase-meta mono">
                    <span>
                      FRAMES {String(phase.startFrame + 1).padStart(3, '0')}–
                      {String(phase.endFrame + 1).padStart(3, '0')}
                    </span>
                    {isCurrent && <span className="phase-active-tag">SELECTED</span>}
                  </div>
                  <h3 className="phase-name">{phase.label}</h3>
                  <p className="phase-desc">{phase.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
