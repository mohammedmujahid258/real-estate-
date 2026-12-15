import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import {
  BASE_FPS,
  CONSTRUCTION_PHASES,
  getFrameUrl,
  getPhaseForFrame,
  SPEED_OPTIONS,
  TOTAL_FRAMES,
} from '../utils/frames';

export function TimelapsePlayer({
  currentFrame,
  setCurrentFrame,
  isPlaying,
  setIsPlaying,
  speed,
  setSpeed,
  isLooping,
  setIsLooping,
  preloader,
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const sliderRef = useRef(null);
  const sliderId = useId();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [frameBuffering, setFrameBuffering] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const activePhase = getPhaseForFrame(currentFrame);
  const completionPct = Math.round(((currentFrame + 1) / TOTAL_FRAMES) * 100);
  const effectiveFps = Math.round(BASE_FPS * speed);

  // Sync slider CSS custom properties for cross-browser track fill
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;
    slider.style.setProperty('--attr-min', '0');
    slider.style.setProperty('--attr-max', String(TOTAL_FRAMES - 1));
    slider.style.setProperty('--control-value', String(currentFrame));
  }, [currentFrame]);

  // Draw current frame onto the 1920x1080 canvas whenever frame or cache updates
  const drawFrame = useCallback(
    (frameIndex) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const img = preloader.getImage(frameIndex);
      if (!img) {
        setFrameBuffering(true);
        preloader.prioritizeFrame(frameIndex);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
        canvas.width = img.naturalWidth || 1920;
        canvas.height = img.naturalHeight || 1080;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setFrameBuffering(false);
      setCanvasReady(true);
    },
    [preloader]
  );

  useEffect(() => {
    drawFrame(currentFrame);
  }, [currentFrame, preloader.loadedCount, drawFrame]);

  // Playback loop via requestAnimationFrame with speed-controlled frame stepping
  useEffect(() => {
    if (!isPlaying) return undefined;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let accumulator = 0;

    const tick = (now) => {
      const frameIntervalMs = 1000 / (BASE_FPS * speed);
      const delta = Math.min(now - lastTimestamp, 250);
      lastTimestamp = now;
      accumulator += delta;

      if (accumulator >= frameIntervalMs) {
        const steps = Math.floor(accumulator / frameIntervalMs);
        accumulator %= frameIntervalMs;

        setCurrentFrame((prev) => {
          const next = prev + steps;
          if (next >= TOTAL_FRAMES) {
            if (isLooping) {
              return next % TOTAL_FRAMES;
            }
            setIsPlaying(false);
            return TOTAL_FRAMES - 1;
          }
          return next;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, isLooping, setCurrentFrame, setIsPlaying]);

  const handleTogglePlay = useCallback(() => {
    if (!isPlaying && currentFrame >= TOTAL_FRAMES - 1) {
      setCurrentFrame(0);
    }
    setIsPlaying((prev) => !prev);
  }, [isPlaying, currentFrame, setCurrentFrame, setIsPlaying]);

  const handlePrevFrame = useCallback(() => {
    setIsPlaying(false);
    setCurrentFrame((prev) => (prev > 0 ? prev - 1 : TOTAL_FRAMES - 1));
  }, [setCurrentFrame, setIsPlaying]);

  const handleNextFrame = useCallback(() => {
    setIsPlaying(false);
    setCurrentFrame((prev) => (prev < TOTAL_FRAMES - 1 ? prev + 1 : 0));
  }, [setCurrentFrame, setIsPlaying]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentFrame(0);
  }, [setCurrentFrame, setIsPlaying]);

  const handleScrub = (event) => {
    const nextFrame = Number(event.target.value);
    setIsPlaying(false);
    preloader.prioritizeFrame(nextFrame);
    setCurrentFrame(nextFrame);
  };

  const handleToggleFullscreen = useCallback(async () => {
    const container = stageRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser policy
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Keyboard shortcuts for cinema controls
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' && event.target?.type !== 'range') return;
      if (tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.code === 'Space' && tag !== 'BUTTON') {
        event.preventDefault();
        handleTogglePlay();
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        handlePrevFrame();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        handleNextFrame();
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handlePrevFrame, handleNextFrame, handleToggleFullscreen]);

  const showInitialLoader = !preloader.firstFrameReady;
  const showBufferingOverlay = showInitialLoader || frameBuffering;

  return (
    <div ref={stageRef} className={`player-shell ${isFullscreen ? 'player-shell--fullscreen' : ''}`}>
      {/* Preload progress bar */}
      {preloader.loadedCount < preloader.totalFrames && (
        <div
          className="preload-bar"
          role="progressbar"
          aria-label="Preloading timelapse frames"
          aria-valuemin={0}
          aria-valuemax={preloader.totalFrames}
          aria-valuenow={preloader.loadedCount}
        >
          <div
            className="preload-bar-fill"
            style={{ width: `${preloader.progressPercent}%` }}
          />
        </div>
      )}

      {/* 16:9 Cinema Viewport */}
      <div className="viewport-frame" onClick={handleTogglePlay}>
        {/* LCP candidate image for immediate first paint */}
        <img
          src={getFrameUrl(0)}
          alt={`Construction timelapse frame ${currentFrame + 1} of ${TOTAL_FRAMES}`}
          fetchPriority="high"
          width={1920}
          height={1080}
          className={`viewport-lcp-img ${canvasReady ? 'is-hidden' : ''}`}
        />

        {/* High-speed zero-flicker canvas */}
        <canvas
          ref={canvasRef}
          width={1920}
          height={1080}
          className="viewport-canvas"
          aria-label={`Construction timelapse frame ${currentFrame + 1} of ${TOTAL_FRAMES}: ${activePhase.label}`}
        />

        {/* Top HUD Overlay */}
        <div className="viewport-hud-top" onClick={(e) => e.stopPropagation()}>
          <div className="hud-badge hud-badge--phase">
            <span className="hud-dot" aria-hidden="true" />
            <span>{activePhase.label}</span>
          </div>

          <div className="hud-telemetry-group">
            <span className="hud-badge mono">
              FRAME {String(currentFrame + 1).padStart(3, '0')} / {TOTAL_FRAMES}
            </span>
            <span className="hud-badge mono hud-badge--accent">
              {speed}x &bull; {effectiveFps} FPS
            </span>
          </div>
        </div>

        {/* Center Play Hint when paused and ready */}
        {!isPlaying && !showBufferingOverlay && (
          <button
            type="button"
            className="viewport-center-play"
            aria-label="Play timelapse"
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePlay();
            }}
          >
            <Play size={28} fill="currentColor" aria-hidden="true" />
          </button>
        )}

        {/* Loading Indicator Overlay */}
        {showBufferingOverlay && (
          <div className="viewport-loader" role="status" aria-live="polite">
            <Loader2 size={32} className="spin" aria-hidden="true" />
            <span className="loader-title">
              {showInitialLoader ? 'Initializing Timelapse Sequence...' : 'Buffering Frame...'}
            </span>
            <span className="loader-sub mono">
              {preloader.loadedCount} / {preloader.totalFrames} frames cached ({preloader.progressPercent}%)
            </span>
          </div>
        )}
      </div>

      {/* Control Deck */}
      <div className="control-deck" onClick={(e) => e.stopPropagation()}>
        {/* Timeline Scrubber */}
        <div className="scrubber-wrap">
          <label htmlFor={sliderId} className="sr-only">
            Timelapse frame timeline
          </label>
          <input
            ref={sliderRef}
            id={sliderId}
            type="range"
            className="timeline-slider"
            min={0}
            max={TOTAL_FRAMES - 1}
            step={1}
            value={currentFrame}
            onChange={handleScrub}
            aria-valuetext={`Frame ${currentFrame + 1} of ${TOTAL_FRAMES}, ${activePhase.label}, ${completionPct}% complete`}
          />

          {/* Phase markers below timeline */}
          <div className="phase-markers" aria-hidden="true">
            {CONSTRUCTION_PHASES.map((phase) => {
              const leftPct = (phase.startFrame / (TOTAL_FRAMES - 1)) * 100;
              const isActive = phase.id === activePhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  className={`phase-marker ${isActive ? 'is-active' : ''}`}
                  style={{ left: `${leftPct}%` }}
                  onClick={() => {
                    setIsPlaying(false);
                    preloader.prioritizeFrame(phase.startFrame);
                    setCurrentFrame(phase.startFrame);
                  }}
                  title={`Jump to ${phase.label} (Frame ${phase.startFrame + 1})`}
                >
                  <span className="phase-marker-tick" />
                  <span className="phase-marker-label">{phase.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Transport & Speed Controls */}
        <div className="controls-row">
          <div className="controls-group">
            <button
              type="button"
              className="ctrl-btn ctrl-btn--primary"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause timelapse' : 'Play timelapse'}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause size={18} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={18} fill="currentColor" aria-hidden="true" />
              )}
              <span className="ctrl-btn-text">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <div className="step-group" role="group" aria-label="Frame stepping controls">
              <button
                type="button"
                className="ctrl-btn"
                onClick={handlePrevFrame}
                aria-label="Previous frame"
                title="Previous frame (Left Arrow)"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ctrl-btn"
                onClick={handleNextFrame}
                aria-label="Next frame"
                title="Next frame (Right Arrow)"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className="ctrl-btn"
              onClick={handleReset}
              aria-label="Restart from frame 1"
              title="Restart sequence"
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="controls-group controls-group--right">
            {/* Speed Selector */}
            <div className="speed-selector" role="group" aria-label="Playback speed">
              {SPEED_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`speed-pill mono ${speed === option ? 'is-active' : ''}`}
                  onClick={() => setSpeed(option)}
                  aria-pressed={speed === option}
                >
                  {option}x
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`ctrl-btn ${isLooping ? 'is-toggled' : ''}`}
              onClick={() => setIsLooping((prev) => !prev)}
              aria-pressed={isLooping}
              aria-label={isLooping ? 'Disable loop playback' : 'Enable loop playback'}
              title="Toggle Loop"
            >
              <Repeat size={16} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="ctrl-btn"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title="Fullscreen (F)"
            >
              {isFullscreen ? (
                <Minimize2 size={16} aria-hidden="true" />
              ) : (
                <Maximize2 size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
