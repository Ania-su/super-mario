export type Phase =
  | "ready"
  | "playing"
  | "paused"
  | "dying"
  | "flag"
  | "won"
  | "gameOver";
export type Facing = "left" | "right";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Body extends Rect {
  vx: number;
  vy: number;
}

export type BlockKind = "brick" | "bonus" | "used" | "solid";
export type BlockContent = "stella" | "peanut";

export interface Block extends Rect {
  id: number;
  kind: BlockKind;
  content?: BlockContent;
  bump: number;
}

export interface Player extends Body {
  facing: Facing;
  grounded: boolean;
  powered: boolean;
  sprinting: boolean;
  jumping: boolean;
  invincible: number;
  coyote: number;
  jumpBuffer: number;
  animTime: number;
}

export type EnemyState = "walking" | "squished" | "flipped";

export interface Enemy extends Body {
  id: number;
  dir: 1 | -1;
  state: EnemyState;
  timer: number;
}

export type StellaState = "emerging" | "active";

export interface StellaItem extends Body {
  id: number;
  state: StellaState;
  dir: 1 | -1;
  timer: number;
  fromY: number;
  toY: number;
}

export interface PeanutPickup extends Rect {
  id: number;
}

export type EffectKind = "peanutPop" | "score" | "debris";

export interface Effect {
  id: number;
  kind: EffectKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  text?: string;
}

export interface FlagPole {
  poleX: number;
  spriteX: number;
  height: number;
}

export interface GameState {
  phase: Phase;
  time: number;
  score: number;
  peanuts: number;
  lives: number;
  screenIndex: number;
  flash: number;
  phaseTime: number;
  flagBonus: number;
  deathPoint: { x: number; y: number };
  endTimer: number;
  player: Player;
  blocks: Block[];
  enemies: Enemy[];
  items: StellaItem[];
  pickups: PeanutPickup[];
  effects: Effect[];
  flag: FlagPole | null;
  nextId: number;
}

export interface FrameInput {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpPressed: boolean; 
  sprint: boolean;
}
