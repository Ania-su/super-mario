export const TILE = 24;
export const COLS = 14;
export const ROWS = 9;
export const GROUND_HEIGHT = 28;
export const VIEW_WIDTH = COLS * TILE;
export const VIEW_HEIGHT = ROWS * TILE + GROUND_HEIGHT; // 240
export const VIEW_ASPECT = VIEW_WIDTH / VIEW_HEIGHT;

export const LOOP = {
  STEP_MS: 1000 / 60,
  MAX_FRAME_MS: 100,
} as const;

export const PLAYER = {
  START_X: 20,
  SMALL: { width: 14, height: 28, sprite: 45 },
  BIG: { width: 20, height: 56, sprite: 64 },
  WALK_SPEED: 80,
  SPRINT_SPEED: 135,
  ACCEL: 520,
  AIR_ACCEL: 380,
  FRICTION: 640,
  AIR_FRICTION: 120,
  JUMP_VELOCITY: 370,
  JUMP_CUT_VELOCITY: 200,
  GRAVITY_RISE: 1100,
  GRAVITY_FALL: 1700,
  MAX_FALL_SPEED: 520,
  COYOTE_MS: 90,
  JUMP_BUFFER_MS: 110,
  STOMP_BOUNCE: 260,
  STOMP_BOUNCE_HELD: 400,
  INVINCIBLE_MS: 1600,
  ANIM_FRAME_MS: 110,
} as const;

export const ENEMY = {
  WIDTH: 18,
  HEIGHT: 18,
  SPEED: 28,
  SQUISH_MS: 380,
  GRAVITY: 1700,
} as const;

export const STELLA = {
  SIZE: 18,
  EMERGE_MS: 450,
  SPEED: 55,
  GRAVITY: 1700,
} as const;

export const BLOCK = {
  BUMP_MS: 150,
  BUMP_HEIGHT: 6,
} as const;

export const PEANUT = {
  SIZE: 20,
  EXTRA_LIFE_EVERY: 25,
} as const;

export const FLAG = {
  SIZE: 65,
  POLE_RATIO: 0.29,
  SLIDE_SPEED: 90,
  WIN_DELAY_MS: 900,
} as const;

export const SCORE = {
  PEANUT: 50,
  STOMP: 100,
  BRICK: 50,
  STELLA: 1000,
  FLAG_MIN: 500,
  FLAG_MAX: 5000,
} as const;

export const RULES = {
  STARTING_LIVES: 3,
  DEATH_FREEZE_MS: 350,
  DEATH_TOTAL_MS: 2000,
  DEATH_HOP_VELOCITY: 330,
  RESPAWN_INVINCIBLE_MS: 3500,
  SCREEN_FLASH_MS: 220,
} as const;
