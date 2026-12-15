
import { memo, useRef } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { EnemyState } from "@/game/types";
import { SPRITES } from "@/constants/sprites";

interface EnemyViewProps {
  x: number;
  y: number;
  w: number;
  h: number;
  state: EnemyState;
  step: number;
  vx: number;
}

function EnemyView({ x, y, w, h, state, step, vx }: EnemyViewProps) {
  const squished = state === "squished";
  const flipped = state === "flipped";

  const lastDirection = useRef<"left" | "right">("right");

  if (vx < -1) {
    lastDirection.current = "left";
  } else if (vx > 1) {
    lastDirection.current = "right";
  }

  const spriteWidth = w * 1.7;
  const spriteHeight = h * 1.7;

  return (
    <View
      style={[
        styles.root,
        {
          left: x,
          bottom: y,
          width: w,
          height: h,
        },
      ]}
      pointerEvents="none"
    >
      <Image
        source={
          squished
            ? SPRITES.ennemi.crushed
            : SPRITES.ennemi.normal
        }
        resizeMode="contain"
        style={[
          styles.sprite,
          {
            width: spriteWidth,
            height: spriteHeight,
            left: (w - spriteWidth) / 2,
            bottom: squished ? -10 : -2,
            transform: [
              { scaleX: lastDirection.current === "right" ? -1 : 1 },
              { scaleY: flipped ? -1 : 1 },
              { translateY: !squished && step === 1 ? -1 : 0 },
            ],
          },
        ]}
      />
    </View>
  );
}

export default memo(EnemyView);

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    overflow: "visible",
  },

  sprite: {
    position: "absolute",
  },
});
