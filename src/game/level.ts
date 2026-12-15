import {
  COLS,
  ENEMY,
  FLAG,
  GROUND_HEIGHT,
  PEANUT,
  ROWS,
  TILE,
} from "@/constants/config";
import { LEVEL_1 } from "./levels";
import type { Block, Enemy, FlagPole, PeanutPickup } from "./types";

export const LEVEL = LEVEL_1;
export const SCREEN_COUNT = LEVEL.length;

export interface ScreenEntities {
  blocks: Block[];
  enemies: Enemy[];
  pickups: PeanutPickup[];
  flag: FlagPole | null;
  nextId: number;
}

function assertValid(rows: readonly string[], index: number): void {
  if (rows.length !== ROWS) {
    throw new Error(
      `Screen ${index + 1} : ${rows.length} lines instead of ${ROWS}.`,
    );
  }
  rows.forEach((row, r) => {
    if (row.length !== COLS) {
      throw new Error(
        `Screen ${index + 1}, line ${r + 1} : ${row.length} columns instead of ${COLS}.`,
      );
    }
  });
}

export function loadScreen(index: number, firstId: number): ScreenEntities {
  const rows = LEVEL[index];
  assertValid(rows, index);

  let id = firstId;
  const blocks: Block[] = [];
  const enemies: Enemy[] = [];
  const pickups: PeanutPickup[] = [];
  let flag: FlagPole | null = null;

  rows.forEach((line, r) => {
    const y = GROUND_HEIGHT + (ROWS - 1 - r) * TILE;
    [...line].forEach((char, c) => {
      const x = c * TILE;
      switch (char) {
        case "B":
          blocks.push({
            id: id++,
            x,
            y,
            w: TILE,
            h: TILE,
            kind: "brick",
            bump: 0,
          });
          break;
        case "?":
          blocks.push({
            id: id++,
            x,
            y,
            w: TILE,
            h: TILE,
            kind: "bonus",
            content: "stella",
            bump: 0,
          });
          break;
        case "c":
          blocks.push({
            id: id++,
            x,
            y,
            w: TILE,
            h: TILE,
            kind: "bonus",
            content: "peanut",
            bump: 0,
          });
          break;
        case "S":
          blocks.push({
            id: id++,
            x,
            y,
            w: TILE,
            h: TILE,
            kind: "solid",
            bump: 0,
          });
          break;
        case "o":
          pickups.push({
            id: id++,
            x: x + (TILE - PEANUT.SIZE) / 2,
            y: y + (TILE - PEANUT.SIZE) / 2,
            w: PEANUT.SIZE,
            h: PEANUT.SIZE,
          });
          break;
        case "E":
          enemies.push({
            id: id++,
            x: x + (TILE - ENEMY.WIDTH) / 2,
            y,
            w: ENEMY.WIDTH,
            h: ENEMY.HEIGHT,
            vx: 0,
            vy: 0,
            dir: enemies.length % 2 === 0 ? -1 : 1,
            state: "walking",
            timer: 0,
          });
          break;
        case "F": {
          const poleX = x + TILE / 2;
          flag = {
            poleX,
            spriteX: poleX - FLAG.SIZE * FLAG.POLE_RATIO,
            height: FLAG.SIZE * 0.9,
          };
          break;
        }
        default:
          break;
      }
    });
  });

  return { blocks, enemies, pickups, flag, nextId: id };
}
