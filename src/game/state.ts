import { GROUND_HEIGHT, PLAYER, RULES } from "@/constants/config";
import { loadScreen } from "./level";
import type { GameState, Phase, Player } from "./types";

export function createPlayer(): Player {
  return {
    x: PLAYER.START_X,
    y: GROUND_HEIGHT,
    w: PLAYER.SMALL.width,
    h: PLAYER.SMALL.height,
    vx: 0,
    vy: 0,
    facing: "right",
    grounded: true,
    powered: false,
    sprinting: false,
    jumping: false,
    invincible: 0,
    coyote: 0,
    jumpBuffer: 0,
    animTime: 0,
  };
}

interface Carry {
  score: number;
  peanuts: number;
  lives: number;
}

export function createGameState(phase: Phase = "ready", carry?: Carry): GameState {
  const screen = loadScreen(0, 1);
  return {
    phase,
    time: 0,
    score: carry?.score ?? 0,
    peanuts: carry?.peanuts ?? 0,
    lives: carry?.lives ?? RULES.STARTING_LIVES,
    screenIndex: 0,
    flash: 0,
    phaseTime: 0,
    flagBonus: 0,
    deathPoint: { x: PLAYER.START_X, y: GROUND_HEIGHT },
    endTimer: 0,
    player: createPlayer(),
    blocks: screen.blocks,
    enemies: screen.enemies,
    items: [],
    pickups: screen.pickups,
    effects: [],
    flag: screen.flag,
    nextId: screen.nextId,
  };
}
