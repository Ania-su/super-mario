import { PLAYER } from "@/constants/config";
import type { Phase, Player } from "./types";

export type AnyaFrame =
  | "still"
  | "left"
  | "right"
  | "jump"
  | "fall"
  | "sprint"
  | "rip"
  | "victory";

export interface AnyaPose {
  frame: AnyaFrame;
  flip: boolean;
  bob: number;
}

export function pickAnyaPose(player: Player, phase: Phase): AnyaPose {
  const faceLeft = player.facing === "left";

  if (phase === "dying" || phase === "gameOver")
    return { frame: "rip", flip: false, bob: 0 };
  if (phase === "flag" || phase === "won")
    return { frame: "victory", flip: false, bob: 0 };

  if (!player.grounded) {
    return {
      frame: player.vy > 0 ? "jump" : "fall",
      flip: faceLeft && player.vy > 0,
      bob: 0,
    };
  }
  if (player.sprinting) return { frame: "sprint", flip: faceLeft, bob: 0 };

  if (Math.abs(player.vx) > 8) {
    const step = Math.floor(player.animTime / PLAYER.ANIM_FRAME_MS) % 2;
    return { frame: faceLeft ? "left" : "right", flip: false, bob: step };
  }
  return { frame: "still", flip: false, bob: 0 };
}
