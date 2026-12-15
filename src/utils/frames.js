export const TOTAL_FRAMES = 240;
export const BASE_FPS = 24;
export const SPEED_OPTIONS = [0.5, 1, 2, 4];

/**
 * Generates the exact public URL for a 0-based frame index (0..239).
 * Maps to /frames/ezgif-frame-001.jpg .. /frames/ezgif-frame-240.jpg
 */
export function getFrameUrl(index) {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
  const padded = String(clamped + 1).padStart(3, '0');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}frames/ezgif-frame-${padded}.jpg`;
}

export const CONSTRUCTION_PHASES = [
  {
    id: 'site-prep',
    label: 'Site Prep & Excavation',
    shortLabel: 'Excavation',
    startFrame: 0,
    endFrame: 47,
    description: 'Ground clearing, shoring walls, and deep foundation excavation.',
  },
  {
    id: 'foundation',
    label: 'Foundation & Substructure',
    shortLabel: 'Foundation',
    startFrame: 48,
    endFrame: 95,
    description: 'Reinforced concrete footings, core mat pour, and lower-level framing.',
  },
  {
    id: 'structure',
    label: 'Structural Steel & Core',
    shortLabel: 'Superstructure',
    startFrame: 96,
    endFrame: 143,
    description: 'Vertical tower rise, primary steel erection, and floor slab decking.',
  },
  {
    id: 'envelope',
    label: 'Facade & Glazing',
    shortLabel: 'Envelope',
    startFrame: 144,
    endFrame: 191,
    description: 'Curtain wall installation, exterior cladding, and weatherproofing.',
  },
  {
    id: 'completion',
    label: 'Finishing & Topping Out',
    shortLabel: 'Completion',
    startFrame: 192,
    endFrame: 239,
    description: 'Crown architectural detailing, crane dismantle, and site finishing.',
  },
];

export function getPhaseForFrame(frameIndex) {
  return (
    CONSTRUCTION_PHASES.find(
      (phase) => frameIndex >= phase.startFrame && frameIndex <= phase.endFrame
    ) || CONSTRUCTION_PHASES[0]
  );
}
