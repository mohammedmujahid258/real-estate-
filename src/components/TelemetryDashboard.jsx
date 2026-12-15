import {
  CONSTRUCTION_PHASES,
  getFrameUrl,
  TOTAL_FRAMES,
} from '../utils/frames';

export function TelemetryDashboard({ selectedPhaseId, onSelectPhase }) {
  const activePhase =
    CONSTRUCTION_PHASES.find((phase) => phase.id === selectedPhaseId) ||
    CONSTRUCTION_PHASES[0];

  return (
    <>
      {/* Project Archive Summary Strip */}
      <div className="telemetry-grid" aria-label="Project Archive Summary">
        <div className="telemetry-card">
          <span className="telemetry-label">TOTAL CAPTURES</span>
          <div className="telemetry-value mono">{TOTAL_FRAMES}</div>
          <span className="telemetry-foot">Sequential site photographs</span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">SELECTED PHASE</span>
          <div className="telemetry-value">{activePhase.shortLabel}</div>
          <span className="telemetry-foot">
            Frames {activePhase.startFrame + 1}–{activePhase.endFrame + 1}
          </span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">ARCHIVE RESOLUTION</span>
          <div className="telemetry-value mono">1920 &times; 1080</div>
          <span className="telemetry-foot">Full HD 16:9 aspect ratio</span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">BUILD COMPLETION</span>
          <div className="telemetry-value mono">100%</div>
          <span className="telemetry-foot">All 5 phases documented</span>
        </div>
      </div>

      {/* Construction Phases Grid */}
      <section id="phases" className="phases-section">
        <div className="section-header">
          <div>
            <span className="section-kicker">MILESTONE CHAPTERS</span>
            <h2 className="section-title">Construction Build Phases</h2>
          </div>
          <p className="section-desc">
            Inspect each documented stage of the building from initial excavation to topping out.
          </p>
        </div>

        <div className="phases-grid">
          {CONSTRUCTION_PHASES.map((phase, idx) => {
            const isCurrent = phase.id === activePhase.id;
            const previewFrame = Math.min(phase.startFrame + 12, phase.endFrame);
            return (
              <button
                key={phase.id}
                type="button"
                className={`phase-card ${isCurrent ? 'is-current' : ''}`}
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
