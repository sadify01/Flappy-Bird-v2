/** Art is authored at 1x and drawn at this scale. */
export const SPRITE_SCALE = 4;

/**
 * The sky art is 138px wide. Drawing the playfield a bit narrower than that
 * 4x width makes the bird, pipes, and ground larger on the phone.
 */
export const ZOOM = 1.28;
export const DESIGN_WIDTH = Math.round((138 * SPRITE_SCALE) / ZOOM);
/** Height used by the simulation tests. A phone grows taller than this. */
export const MIN_WORLD_HEIGHT = 256 * 3.5;

export const PIPE_WIDTH = 26 * SPRITE_SCALE;
/** Lip of the pipe sprite, in source pixels. The shaft is tiled separately so long pipes stay crisp. */
export const PIPE_CAP_SOURCE = 13;
export const PIPE_CAP_HEIGHT = PIPE_CAP_SOURCE * SPRITE_SCALE;

/** Opening between the pipes. Matches the old quarter-screen gap on a 896px world. */
export const GAP_SIZE = 216;
export const GAP_MARGIN_TOP = 150;
export const GAP_MARGIN_BOTTOM = 148;
/** Distance from one pipe's left edge to the next. */
export const PIPE_SPACING = 360;

export const BIRD_WIDTH = 17 * SPRITE_SCALE;
export const BIRD_HEIGHT = 12 * SPRITE_SCALE;

/**
 * The pygame loop stepped at 165 Hz. These are the same speeds in pixels per second,
 * so a 60 Hz and a 120 Hz screen travel the same distance.
 */
const LEGACY_FRAME = 1 / 165;
export const GRAVITY = 0.1 / LEGACY_FRAME / LEGACY_FRAME;
export const FLAP_VELOCITY = -5 / LEGACY_FRAME;
export const MAX_FALL_SPEED = 12 / LEGACY_FRAME;
export const SCROLL_SPEED = 5 * 60;
export const PITCH_HOLD = 90 * LEGACY_FRAME;
export const PITCH_SPEED = 6 * 60;
export const WING_FRAME_TIME = 5 / 60;

/** How much of the ground image stays on screen. */
export const GROUND_VISIBLE = 112;
export const LAND_WIDTH = 168 * SPRITE_SCALE;
export const LAND_HEIGHT = 56 * SPRITE_SCALE;

export const SKY_COLOR = '#54c0c9';

export function worldSize(screenWidth: number, screenHeight: number): { width: number; height: number } {
  const width = DESIGN_WIDTH;
  const height = Math.max(1, Math.round((width * screenHeight) / Math.max(1, screenWidth)));
  return { width, height };
}

export function groundY(worldHeight: number): number {
  return worldHeight - GROUND_VISIBLE;
}
