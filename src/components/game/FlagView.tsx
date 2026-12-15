import { memo } from "react";
import { Image, StyleSheet } from "react-native";
import { FLAG, GROUND_HEIGHT } from "@/constants/config";
import { SPRITES } from "@/constants/sprites";

function FlagView({ spriteX }: { spriteX: number }) {
  return (
    <Image
      source={SPRITES.flag}
      resizeMode="contain"
      style={[styles.flag, { left: spriteX, bottom: GROUND_HEIGHT - 2, width: FLAG.SIZE, height: FLAG.SIZE }]}
    />
  );
}

export default memo(FlagView);

const styles = StyleSheet.create({
  flag: { position: "absolute" },
});
