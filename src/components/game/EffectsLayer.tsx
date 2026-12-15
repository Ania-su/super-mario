import { memo } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SPRITES } from "@/constants/sprites";
import type { Effect } from "@/game/types";
import { colors } from "@/theme";

function EffectsLayer({ effects }: { effects: Effect[] }) {
  return (
    <>
      {effects.map((effect) => {
        const fade = Math.max(0, 1 - effect.age / effect.life);
        if (effect.kind === "peanutPop") {
          return (
            <Image
              key={effect.id}
              source={SPRITES.peanut}
              resizeMode="contain"
              style={[styles.peanut, { left: effect.x - 7, bottom: effect.y, opacity: Math.min(1, fade * 2) }]}
            />
          );
        }
        if (effect.kind === "debris") {
          return <View key={effect.id} style={[styles.debris, { left: effect.x - 4, bottom: effect.y - 4 }]} />;
        }
        return (
          <Text key={effect.id} style={[styles.score, { left: effect.x - 20, bottom: effect.y, opacity: fade }]}>
            {effect.text}
          </Text>
        );
      })}
    </>
  );
}

export default memo(EffectsLayer);

const styles = StyleSheet.create({
  peanut: { position: "absolute", width: 14, height: 14 },
  debris: { position: "absolute", width: 8, height: 8, backgroundColor: "#B5683B", borderWidth: 1, borderColor: "#6E3A1E" },
  score: {
    position: "absolute",
    width: 40,
    textAlign: "center",
    fontSize: 8,
    fontWeight: "900",
    color: colors.hudText,
    textShadowColor: "rgba(120,60,40,0.9)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
});
