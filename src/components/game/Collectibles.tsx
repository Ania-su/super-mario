import { memo } from "react";
import { Image, StyleSheet } from "react-native";
import { SPRITES } from "@/constants/sprites";
import type { PeanutPickup, StellaItem } from "@/game/types";

export const PeanutView = memo(function PeanutView({ x, y, w, h }: Pick<PeanutPickup, "x" | "y" | "w" | "h">) {
  return (
    <Image
      source={SPRITES.peanut}
      resizeMode="contain"
      style={[styles.item, { left: x, bottom: y, width: w, height: h }]}
    />
  );
});

export const StellaView = memo(function StellaView({ x, y, w, h }: Pick<StellaItem, "x" | "y" | "w" | "h">) {
  return (
    <Image
      source={SPRITES.stella}
      resizeMode="contain"
      style={[styles.item, { left: x, bottom: y, width: w, height: h }]}
    />
  );
});

const styles = StyleSheet.create({
  item: { position: "absolute" },
});
