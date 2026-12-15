import { memo } from "react";
import { Image, StyleSheet, View } from "react-native";
import { BLOCK, TILE } from "@/constants/config";
import { SPRITES } from "@/constants/sprites";
import type { BlockKind } from "@/game/types";
import { colors } from "@/theme";

interface BlockViewProps {
  x: number;
  y: number;
  kind: BlockKind;
  bump: number;
}

function BlockView({ x, y, kind, bump }: BlockViewProps) {
  const lift = bump > 0 ? Math.sin((bump / BLOCK.BUMP_MS) * Math.PI) * BLOCK.BUMP_HEIGHT : 0;
  const position = { left: x, bottom: y + lift };

  if (kind === "brick") {
    return <Image source={SPRITES.block.brick} style={[styles.tile, position]} resizeMode="stretch" />;
  }
  if (kind === "bonus") {
    return <Image source={SPRITES.block.bonus} style={[styles.tile, position]} resizeMode="stretch" />;
  }
  if (kind === "used") {
    return <View style={[styles.tile, styles.used, position]} />;
  }
  return (
    <View style={[styles.tile, styles.solid, position]}>
      <View style={styles.solidShine} />
    </View>
  );
}

export default memo(BlockView);

const styles = StyleSheet.create({
  tile: { position: "absolute", width: TILE, height: TILE },
  used: {
    backgroundColor: colors.usedBlock,
    borderWidth: 2,
    borderColor: colors.usedBlockBorder,
    borderRadius: 2,
  },
  solid: {
    backgroundColor: "#D9A66A",
    borderWidth: 2,
    borderColor: "#8A5A2B",
    borderRadius: 2,
  },
  solidShine: {
    position: "absolute",
    top: 2,
    left: 2,
    width: TILE - 10,
    height: 3,
    backgroundColor: "#F3D2A4",
  },
});
