import type { Body, Rect } from "./types";
import { GROUND_HEIGHT } from "@/constants/config";

export function overlaps(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export function approach(value: number, target: number, delta: number): number {
  if (value < target) return Math.min(value + delta, target);
  if (value > target) return Math.max(value - delta, target);
  return value;
}

export interface Contacts<T extends Rect> {
  left: boolean;
  right: boolean;
  ground: boolean;
  ceiling: T | null;
}

export function moveBody<T extends Rect>(
  body: Body,
  dt: number,
  solids: readonly T[],
): Contacts<T> {
  const contacts: Contacts<T> = {
    left: false,
    right: false,
    ground: false,
    ceiling: null,
  };

  // --- Axe X
  body.x += body.vx * dt;
  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    if (body.vx > 0) {
      body.x = s.x - body.w;
      contacts.right = true;
    } else if (body.vx < 0) {
      body.x = s.x + s.w;
      contacts.left = true;
    }
  }

  // --- Axe Y
  body.y += body.vy * dt;
  if (body.y < GROUND_HEIGHT) {
    body.y = GROUND_HEIGHT;
    if (body.vy <= 0) contacts.ground = true;
  }

  let bestOverlap = 0;
  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    if (body.vy <= 0) {
      body.y = s.y + s.h;
      contacts.ground = true;
    } else {
      body.y = s.y - body.h;
      const shared =
        Math.min(body.x + body.w, s.x + s.w) - Math.max(body.x, s.x);
      if (shared > bestOverlap) {
        bestOverlap = shared;
        contacts.ceiling = s;
      }
    }
  }
  return contacts;
}

export function unstick(body: Body, solids: readonly Rect[]): void {
  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    const pushLeft = body.x + body.w - s.x;
    const pushRight = s.x + s.w - body.x;
    body.x += pushLeft < pushRight ? -pushLeft : pushRight;
  }
}
