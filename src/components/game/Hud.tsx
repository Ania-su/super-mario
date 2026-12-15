import { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SPRITES } from "@/constants/sprites";
import { colors } from "@/theme";

interface HudProps {
  score: number;
  peanuts: number;
  lives: number;
  powered: boolean;
  screen: number;
  screenCount: number;
}

function Hud({ score, peanuts, lives, powered, screen, screenCount}: HudProps) {
  return (
    <>
    <View pointerEvents="none" style={styles.bar}>
      <View style={styles.group}>
        <Image source={SPRITES.peanut} style={styles.icon} resizeMode="contain" />
        <Text style={styles.text}>×{String(peanuts).padStart(2, "0")}</Text>
        {powered && <Image source={SPRITES.stella} style={styles.icon} resizeMode="contain" />}
      </View>

      <View style={styles.center}>
        <Text style={styles.text}>{String(score).padStart(6, "0")}</Text>
        <Text style={styles.sub}>
          {screen}/{screenCount}
        </Text>
      </View>

      <Text style={[styles.text, styles.lives]}>♥ ×{lives}</Text>
    </View>
    </>
  );
}

export default memo(Hud);

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.hud,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  group: { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 64 },
  center: { alignItems: "center" },
  icon: { width: 14, height: 14 },
  text: { color: colors.hudText, fontSize: 12, fontWeight: "900", fontVariant: ["tabular-nums"], letterSpacing: 1 },
  sub: { color: colors.hudAccent, fontSize: 8, fontWeight: "800", letterSpacing: 1 },
  lives: { color: colors.heart, minWidth: 64, textAlign: "right" },
  pause: {
    position: "absolute",
    top: 42,
    right: 8,
    width: 26,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.hud,
    alignItems: "center",
    justifyContent: "center",
  },
  pausePressed: { opacity: 0.7 },
  pauseText: { color: colors.hudText, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
});
