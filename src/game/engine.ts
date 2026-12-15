import {
  BLOCK,
  ENEMY,
  FLAG,
  GROUND_HEIGHT,
  PEANUT,
  PLAYER,
  RULES,
  SCORE,
  STELLA,
  TILE,
  VIEW_WIDTH,
} from "@/constants/config";
import { LEVEL, SCREEN_COUNT, loadScreen } from "./level";
import { approach, moveBody, overlaps, unstick } from "./physics";
import type { Block, Effect, EffectKind, FrameInput, GameState } from "./types";

/* -------------------------------------------------------------------------- */
/*  Point d'entrée : une étape de simulation, fonction pure (état -> état).   */
/* -------------------------------------------------------------------------- */

export function stepGame(
  state: GameState,
  input: FrameInput,
  dt: number,
): GameState {
  switch (state.phase) {
    case "playing":
      return stepPlaying(state, input, dt);
    case "dying":
      return stepDying(state, dt);
    case "flag":
      return stepFlag(state, dt);
    default:
      return state;
  }
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    player: { ...state.player },
    blocks: state.blocks.map((b) => ({ ...b })),
    enemies: state.enemies.map((e) => ({ ...e })),
    items: state.items.map((i) => ({ ...i })),
    effects: state.effects.map((f) => ({ ...f })),
  };
}

/* -------------------------------------------------------------------------- */
/*  Phases                                                                    */
/* -------------------------------------------------------------------------- */

function stepPlaying(
  prev: GameState,
  input: FrameInput,
  dt: number,
): GameState {
  const s = cloneState(prev);
  const dtMs = dt * 1000;
  s.time += dtMs;
  s.flash = Math.max(0, s.flash - dtMs);

  updateBlocks(s, dtMs);
  updatePlayer(s, input, dt);
  updateEnemies(s, dt);
  updateItems(s, dt);
  resolvePlayerVsEnemies(s, input);
  resolvePlayerVsItems(s);
  resolvePlayerVsPeanuts(s);
  checkFlag(s);
  checkScreenEdge(s);
  updateEffects(s, dt);
  return s;
}

function stepDying(prev: GameState, dt: number): GameState {
  const s = cloneState(prev);
  const dtMs = dt * 1000;
  const before = s.phaseTime;
  s.phaseTime += dtMs;
  const p = s.player;

  if (s.phaseTime >= RULES.DEATH_FREEZE_MS) {
    if (before < RULES.DEATH_FREEZE_MS) p.vy = RULES.DEATH_HOP_VELOCITY;
    p.vy -= PLAYER.GRAVITY_FALL * dt;
    p.y += p.vy * dt;
  }
  updateEffects(s, dt);

  if (s.phaseTime >= RULES.DEATH_TOTAL_MS) {
    if (s.lives <= 0) {
      s.phase = "gameOver";
      return s;
    }
    return respawnInPlace(s);
  }
  return s;
}

function respawnInPlace(s: GameState): GameState {
  const p = s.player;
  p.x = s.deathPoint.x;
  p.y = s.deathPoint.y;
  p.vx = 0;
  p.vy = 0;
  p.grounded = false;
  p.jumping = false;
  p.sprinting = false;
  p.coyote = 0;
  p.jumpBuffer = 0;
  p.invincible = RULES.RESPAWN_INVINCIBLE_MS;
  s.phase = "playing";
  s.phaseTime = 0;
  return s;
}

function stepFlag(prev: GameState, dt: number): GameState {
  const s = cloneState(prev);
  const dtMs = dt * 1000;
  s.phaseTime += dtMs;
  const p = s.player;

  if (p.y > GROUND_HEIGHT) {
    p.y = Math.max(GROUND_HEIGHT, p.y - FLAG.SLIDE_SPEED * dt);
  } else {
    s.endTimer += dtMs;
    if (s.endTimer >= FLAG.WIN_DELAY_MS) s.phase = "won";
  }
  updateEffects(s, dt);
  return s;
}

/* -------------------------------------------------------------------------- */
/*  Joueur                                                                    */
/* -------------------------------------------------------------------------- */

function updatePlayer(s: GameState, input: FrameInput, dt: number): void {
  const p = s.player;
  const dtMs = dt * 1000;

  p.invincible = Math.max(0, p.invincible - dtMs);

  const wantsSprint = p.powered && input.sprint;
  const maxSpeed = wantsSprint ? PLAYER.SPRINT_SPEED : PLAYER.WALK_SPEED;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);

  if (dir !== 0) {
    p.facing = dir > 0 ? "right" : "left";
    const turning = p.vx !== 0 && Math.sign(p.vx) !== dir;
    const accel =
      (p.grounded ? PLAYER.ACCEL : PLAYER.AIR_ACCEL) * (turning ? 2 : 1);
    if (Math.sign(p.vx) === dir && Math.abs(p.vx) > maxSpeed) {
      p.vx = approach(p.vx, dir * maxSpeed, PLAYER.FRICTION * dt); // relâche le sprint : on ralentit
    } else {
      p.vx = approach(p.vx, dir * maxSpeed, accel * dt);
    }
  } else {
    p.vx = approach(
      p.vx,
      0,
      (p.grounded ? PLAYER.FRICTION : PLAYER.AIR_FRICTION) * dt,
    );
  }

  p.coyote = p.grounded ? PLAYER.COYOTE_MS : Math.max(0, p.coyote - dtMs);
  p.jumpBuffer = input.jumpPressed
    ? PLAYER.JUMP_BUFFER_MS
    : Math.max(0, p.jumpBuffer - dtMs);

  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = PLAYER.JUMP_VELOCITY;
    p.grounded = false;
    p.jumping = true;
    p.coyote = 0;
    p.jumpBuffer = 0;
  }
  if (p.jumping && !input.jump && p.vy > PLAYER.JUMP_CUT_VELOCITY) {
    p.vy = PLAYER.JUMP_CUT_VELOCITY;
    p.jumping = false;
  }
  if (p.vy <= 0) p.jumping = false;

  const gravity = p.vy > 0 ? PLAYER.GRAVITY_RISE : PLAYER.GRAVITY_FALL;
  p.vy = Math.max(p.vy - gravity * dt, -PLAYER.MAX_FALL_SPEED);

  const contacts = moveBody(p, dt, s.blocks);
  p.grounded = contacts.ground;
  if (contacts.ground && p.vy < 0) p.vy = 0;
  if (contacts.left || contacts.right) p.vx = 0;
  if (contacts.ceiling) {
    p.vy = 0;
    p.jumping = false;
    hitBlock(s, contacts.ceiling);
  }

  if (p.x < 0) {
    p.x = 0;
    p.vx = 0;
  }
  if (s.screenIndex === SCREEN_COUNT - 1 && p.x + p.w > VIEW_WIDTH) {
    p.x = VIEW_WIDTH - p.w;
    p.vx = 0;
  }

  p.sprinting =
    p.grounded && wantsSprint && Math.abs(p.vx) > PLAYER.WALK_SPEED + 5;
  p.animTime = p.grounded && Math.abs(p.vx) > 8 ? p.animTime + dtMs : 0;
}

function setPowered(s: GameState, powered: boolean): void {
  const p = s.player;
  const size = powered ? PLAYER.BIG : PLAYER.SMALL;
  const centerX = p.x + p.w / 2;
  p.powered = powered;
  p.w = size.width;
  p.h = size.height;
  p.x = centerX - p.w / 2;
  if (powered) unstick(p, s.blocks);
}

function hurtPlayer(s: GameState): void {
  const p = s.player;
  if (p.powered) {
    setPowered(s, false);
    p.invincible = PLAYER.INVINCIBLE_MS;
    p.sprinting = false;
    return;
  }
  killPlayer(s);
}

function killPlayer(s: GameState): void {
  s.phase = "dying";
  s.phaseTime = 0;
  s.lives -= 1;
  s.deathPoint = { x: s.player.x, y: s.player.y };
  s.player.vx = 0;
  s.player.vy = 0;
  s.player.invincible = 0;
  s.player.sprinting = false;
}

/* -------------------------------------------------------------------------- */
/*  Blocs                                                                     */
/* -------------------------------------------------------------------------- */

function updateBlocks(s: GameState, dtMs: number): void {
  for (const b of s.blocks) if (b.bump > 0) b.bump = Math.max(0, b.bump - dtMs);
}

function hitBlock(s: GameState, block: Block): void {
  const powered = s.player.powered;

  if (block.kind === "bonus") {
    block.kind = "used";
    block.bump = BLOCK.BUMP_MS;
    if (block.content === "stella") spawnStella(s, block);
    else popPeanut(s, block);
  } else if (block.kind === "brick") {
    if (powered) {
      breakBrick(s, block);
    } else {
      block.bump = BLOCK.BUMP_MS;
    }
  } else if (block.kind === "used") {
    block.bump = BLOCK.BUMP_MS;
  }

  for (const e of s.enemies) {
    const standing =
      e.state === "walking" && Math.abs(e.y - (block.y + block.h)) < 2;
    const sameColumn = e.x < block.x + block.w && e.x + e.w > block.x;
    if (standing && sameColumn) {
      e.state = "flipped";
      e.vy = 220;
      e.vx = (e.x + e.w / 2 < s.player.x + s.player.w / 2 ? -1 : 1) * 40;
      addScore(s, SCORE.STOMP, e.x + e.w / 2, e.y + e.h);
    }
  }
}

function spawnStella(s: GameState, block: Block): void {
  s.items.push({
    id: s.nextId++,
    x: block.x + (TILE - STELLA.SIZE) / 2,
    y: block.y,
    w: STELLA.SIZE,
    h: STELLA.SIZE,
    vx: 0,
    vy: 0,
    state: "emerging",
    dir: 1,
    timer: 0,
    fromY: block.y,
    toY: block.y + TILE,
  });
}

function popPeanut(s: GameState, block: Block): void {
  pushEffect(s, "peanutPop", block.x + TILE / 2, block.y + TILE, 0, 330, 520);
  collectPeanut(s);
}

function breakBrick(s: GameState, block: Block): void {
  s.blocks = s.blocks.filter((b) => b.id !== block.id);
  s.score += SCORE.BRICK;
  const cx = block.x + TILE / 2;
  const cy = block.y + TILE / 2;
  pushEffect(s, "debris", cx - 5, cy + 4, -70, 230, 900);
  pushEffect(s, "debris", cx + 5, cy + 4, 70, 230, 900);
  pushEffect(s, "debris", cx - 5, cy - 4, -50, 150, 900);
  pushEffect(s, "debris", cx + 5, cy - 4, 50, 150, 900);
}

/* -------------------------------------------------------------------------- */
/*  Ennemis                                                                   */
/* -------------------------------------------------------------------------- */

function updateEnemies(s: GameState, dt: number): void {
  const dtMs = dt * 1000;

  for (const e of s.enemies) {
    if (e.state === "walking") {
      e.vx = e.dir * ENEMY.SPEED;
      e.vy -= ENEMY.GRAVITY * dt;
      const contacts = moveBody(e, dt, s.blocks);
      if (contacts.ground) e.vy = 0;
      if (contacts.right) e.dir = -1;
      if (contacts.left) e.dir = 1;
      if (e.x <= 0) {
        e.x = 0;
        e.dir = 1;
      } else if (e.x + e.w >= VIEW_WIDTH) {
        e.x = VIEW_WIDTH - e.w;
        e.dir = -1;
      }
    } else if (e.state === "squished") {
      e.timer -= dtMs;
    } else {
      e.vy -= ENEMY.GRAVITY * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
  }

  const walkers = s.enemies.filter((e) => e.state === "walking");
  for (let i = 0; i < walkers.length; i++) {
    for (let j = i + 1; j < walkers.length; j++) {
      const a = walkers[i];
      const b = walkers[j];
      if (!overlaps(a, b)) continue;
      const [left, right] = a.x < b.x ? [a, b] : [b, a];
      if (left.dir === 1 && right.dir === -1) {
        left.dir = -1;
        right.dir = 1;
      }
    }
  }

  s.enemies = s.enemies.filter(
    (e) =>
      !(e.state === "squished" && e.timer <= 0) &&
      !(e.state === "flipped" && e.y < -40),
  );
}

function resolvePlayerVsEnemies(s: GameState, input: FrameInput): void {
  const p = s.player;
  for (const e of s.enemies) {
    if (e.state !== "walking" || !overlaps(p, e)) continue;

    const stomping = p.vy < 0 && p.y > e.y + e.h * 0.4;
    if (stomping) {
      e.state = "squished";
      e.timer = ENEMY.SQUISH_MS;
      e.vx = 0;
      p.y = Math.max(p.y, e.y + e.h);
      p.vy = input.jump ? PLAYER.STOMP_BOUNCE_HELD : PLAYER.STOMP_BOUNCE;
      p.jumping = input.jump;
      p.grounded = false;
      addScore(s, SCORE.STOMP, e.x + e.w / 2, e.y + e.h);
    } else if (p.invincible <= 0) {
      hurtPlayer(s);
      if (s.phase !== "playing") return;
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  Stella et cacahuètes                                                      */
/* -------------------------------------------------------------------------- */

function updateItems(s: GameState, dt: number): void {
  const dtMs = dt * 1000;
  for (const item of s.items) {
    if (item.state === "emerging") {
      item.timer += dtMs;
      const t = Math.min(1, item.timer / STELLA.EMERGE_MS);
      item.y = item.fromY + (item.toY - item.fromY) * t;
      if (t >= 1) item.state = "active";
      continue;
    }
    item.vx = item.dir * STELLA.SPEED;
    item.vy -= STELLA.GRAVITY * dt;
    const contacts = moveBody(item, dt, s.blocks);
    if (contacts.ground) item.vy = 0;
    if (contacts.right) item.dir = -1;
    if (contacts.left) item.dir = 1;
  }
  s.items = s.items.filter((i) => i.x > -TILE && i.x < VIEW_WIDTH + TILE);
}

function resolvePlayerVsItems(s: GameState): void {
  const p = s.player;
  const remaining = [];
  for (const item of s.items) {
    if (item.state === "active" && overlaps(p, item)) {
      if (!p.powered) setPowered(s, true);
      addScore(s, SCORE.STELLA, item.x + item.w / 2, item.y + item.h);
    } else {
      remaining.push(item);
    }
  }
  s.items = remaining;
}

function resolvePlayerVsPeanuts(s: GameState): void {
  const p = s.player;
  const remaining = s.pickups.filter((pickup) => !overlaps(p, pickup));
  if (remaining.length === s.pickups.length) return;
  const collected = s.pickups.length - remaining.length;
  for (let i = 0; i < collected; i++) collectPeanut(s);
  s.pickups = remaining;
}

function collectPeanut(s: GameState): void {
  s.peanuts += 1;
  s.score += SCORE.PEANUT;
  if (s.peanuts % PEANUT.EXTRA_LIFE_EVERY === 0) {
    s.lives += 1;
    pushEffect(
      s,
      "score",
      s.player.x + s.player.w / 2,
      s.player.y + s.player.h + 6,
      0,
      0,
      900,
      "1UP",
    );
  }
}

/* -------------------------------------------------------------------------- */
/*  Drapeau et changement d'écran                                             */
/* -------------------------------------------------------------------------- */

function checkFlag(s: GameState): void {
  const flag = s.flag;
  if (!flag) return;
  const p = s.player;
  const pole = { x: flag.poleX - 3, y: GROUND_HEIGHT, w: 6, h: flag.height };
  if (!overlaps(p, pole)) return;

  const ratio = Math.min(
    1,
    Math.max(0, (p.y - GROUND_HEIGHT) / Math.max(1, flag.height - 20)),
  );
  const raw = SCORE.FLAG_MIN + ratio * (SCORE.FLAG_MAX - SCORE.FLAG_MIN);
  const bonus = Math.round(raw / 100) * 100;

  s.phase = "flag";
  s.phaseTime = 0;
  s.endTimer = 0;
  s.flagBonus = bonus;
  addScore(s, bonus, flag.poleX, p.y + p.h + 4);
  p.vx = 0;
  p.vy = 0;
  p.x = flag.poleX - p.w / 2;
  p.facing = "right";
  p.sprinting = false;
  p.invincible = 0;
}

function checkScreenEdge(s: GameState): void {
  const p = s.player;
  if (s.screenIndex >= SCREEN_COUNT - 1) return;
  if (p.x + p.w / 2 < VIEW_WIDTH) return;

  const next = loadScreen(s.screenIndex + 1, s.nextId);
  s.screenIndex += 1;
  s.blocks = next.blocks;
  s.enemies = next.enemies;
  s.pickups = next.pickups;
  s.flag = next.flag;
  s.nextId = next.nextId;
  s.items = [];
  s.effects = [];
  s.flash = RULES.SCREEN_FLASH_MS;
  p.x = 2;
}

/* -------------------------------------------------------------------------- */
/*  Effets visuels                                                            */
/* -------------------------------------------------------------------------- */

function pushEffect(
  s: GameState,
  kind: EffectKind,
  x: number,
  y: number,
  vx: number,
  vy: number,
  life: number,
  text?: string,
): void {
  const effect: Effect = {
    id: s.nextId++,
    kind,
    x,
    y,
    vx,
    vy,
    age: 0,
    life,
    text,
  };
  s.effects.push(effect);
}

function addScore(s: GameState, points: number, x: number, y: number): void {
  s.score += points;
  pushEffect(s, "score", x, y, 0, 0, 800, String(points));
}

function updateEffects(s: GameState, dt: number): void {
  const dtMs = dt * 1000;
  for (const f of s.effects) {
    f.age += dtMs;
    if (f.kind === "score") {
      f.y += 24 * dt;
    } else {
      f.vy -= (f.kind === "debris" ? 1100 : 1500) * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }
  s.effects = s.effects.filter((f) => f.age < f.life);
}

export { LEVEL };
