import {
  BASE_FPS,
  CONSTRUCTION_PHASES,
  getFrameUrl,
  getPhaseForFrame,
  TOTAL_FRAMES,
} from '../utils/frames';

export function TelemetryDashboard({
  currentFrame,
  speed,
  isPlaying,
  preloader,
  onSelectPhaseFrame,
}) {
  const activePhase = getPhaseForFrame(currentFrame);
  const progressPct = Math.round(((currentFrame + 1) / TOTAL_FRAMES) * 100);
  const effectiveFps = Math.round(BASE_FPS * speed);

  return (
    <>
      {/* Live Telemetry Strip */}
      <div className="telemetry-grid" aria-label="Live Playback Telemetry">
        <div className="telemetry-card">
          <span className="telemetry-label">CURRENT FRAME</span>
          <div className="telemetry-value mono">
            {String(currentFrame + 1).padStart(3, '0')}
            <span className="telemetry-muted"> / {TOTAL_FRAMES}</span>
          </div>
          <span className="telemetry-foot">{progressPct}% of sequence</span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">ACTIVE PHASE</span>
          <div className="telemetry-value">{activePhase.shortLabel}</div>
          <span className="telemetry-foot">
            Frames {activePhase.startFrame + 1}–{activePhase.endFrame + 1}
          </span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">PLAYBACK RATE</span>
          <div className="telemetry-value mono">
            {speed}x <span className="telemetry-muted">({effectiveFps} fps)</span>
          </div>
          <span className="telemetry-foot">{isPlaying ? 'Playing live' : 'Paused'}</span>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">CACHE BUFFER</span>
          <div className="telemetry-value mono">
            {preloader.progressPercent}%
            <span className="telemetry-muted"> ({preloader.loadedCount})</span>
          </div>
          <span className="telemetry-foot">
            {preloader.loadedCount === TOTAL_FRAMES ? 'All frames ready' : 'Preloading in background'}
          </span>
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
            Select any milestone below to jump directly to that stage in the timelapse sequence.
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
                onClick={() => onSelectPhaseFrame(phase.startFrame)}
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
                    {isCurrent && <span className="phase-active-tag">ACTIVE</span>}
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
