import { memo } from "react";
import { Image, StyleSheet } from "react-native";
import { PLAYER } from "@/constants/config";
import { SPRITES } from "@/constants/sprites";
import { pickAnyaPose } from "@/game/animation";
import type { Phase, Player } from "@/game/types";

interface AnyaSpriteProps {
  player: Player;
  phase: Phase;
  time: number;
}

const SPRINT_RATIO = 303 / 280;

function AnyaSprite({ player, phase, time }: AnyaSpriteProps) {
  const pose = pickAnyaPose(player, phase);
  const box = player.powered ? PLAYER.BIG.sprite : PLAYER.SMALL.sprite;
  const width = pose.frame === "sprint" ? box * SPRINT_RATIO : box;
  const centerX = player.x + player.w / 2;

  const blinking = player.invincible > 0 && Math.floor(time / 80) % 2 === 0;

  return (
    <Image
      source={SPRITES.anya[pose.frame]}
      resizeMode="contain"
      style={[
        styles.sprite,
        {
          width,
          height: box,
          left: centerX - width / 2,
          bottom: player.y - 4 + pose.bob,
          opacity: blinking ? 0.35 : 1,
          transform: [{ scaleX: pose.flip ? -1 : 1 }],
        },
      ]}
    />
  );
}

export default memo(AnyaSprite);

const styles = StyleSheet.create({
  sprite: { 
    position: "absolute" ,
  },
});
