/** Port of the pygame settings. Speeds that were multiplied by `dt` are per 165 Hz step. */
export const SPRITE_SCALE = 4;

export const GAME_WIDTH = 138 * SPRITE_SCALE;
export const GAME_HEIGHT = 256 * 3.5;

export const PIPE_WIDTH = 26 * SPRITE_SCALE;
export const PIPE_HEIGHT = 160 * SPRITE_SCALE;
export const SPACE_SIZE = GAME_HEIGHT / 4;

export const BACKGROUND_WIDTH = 138 * SPRITE_SCALE;
export const BACKGROUND_HEIGHT = 256 * SPRITE_SCALE;

export const REFRESH_RATE = 165;
export const DT = 60 / REFRESH_RATE;
export const STEP_MS = 1000 / REFRESH_RATE;

export const BIRD_WIDTH = 17 * SPRITE_SCALE;
export const BIRD_HEIGHT = 12 * SPRITE_SCALE;

export const GRAVITY = 0.1;
export const FLAP_VELOCITY = -5;
export const MAX_FALL_SPEED = 12;
export const SCROLL_SPEED = 5;

export const LAND_WIDTH = 168 * SPRITE_SCALE;
export const LAND_HEIGHT = 56 * SPRITE_SCALE;
export const LAND_Y = GAME_HEIGHT - GAME_HEIGHT / 8;

export const BIRD_START_X = GAME_WIDTH / (7 / 2);
export const BIRD_START_Y = GAME_HEIGHT / 2;

export const SKY_COLOR = '#54c0c9';
