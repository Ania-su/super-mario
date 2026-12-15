import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { GameControls } from "@/hooks/useGame";
import { colors } from "@/theme";
import ActionButtons from "./ActionButtons";
import DPad from "./DPad";

interface ConsoleProps {
  controls: GameControls;
  children: ReactNode;
}

export default function Console({ controls, children }: ConsoleProps) {
  return (
    <View style={styles.shell}>
      <View style={styles.topRow}>
        <View style={styles.led} />
        <Text style={styles.power}>PEANUT</Text>
      </View>

      <View style={styles.bezel}>
        <View style={styles.screen}>{children}</View>
      </View>

      <View style={styles.controls}>
        <DPad onLeft={controls.setLeft} onRight={controls.setRight} onUp={controls.setJump} />
        <ActionButtons onJump={controls.setJump} onSprint={controls.setSprint} />
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.pills}>
          <Pill label="SELECT" />
          <Pill label="START" onPress={controls.toggle} />
        </View>
        <View style={styles.speaker}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.speakerLine} />
          ))}
        </View>
      </View>

      <Text style={styles.brand}>NINTENDO GIRLY RETRO</Text>
    </View>
  );
}

function Pill({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <View style={styles.pillWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
      />
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: colors.shell,
    borderRadius: 34,
    borderBottomRightRadius: 70,
    borderWidth: 4,
    borderColor: colors.shellBorder,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 18,
    shadowColor: "#B85A76",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, paddingLeft: 6 },
  led: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FF3D7F", borderWidth: 1, borderColor: "#FFF4E6" },
  power: { color: colors.brand, fontSize: 9, fontWeight: "900", letterSpacing: 2 },
  bezel: {
    backgroundColor: colors.bezel,
    borderColor: colors.bezelBorder,
    borderWidth: 3,
    borderRadius: 18,
    padding: 10,
  },
  screen: {
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: colors.bezelInner,
    backgroundColor: colors.bezelInner,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 26,
    paddingHorizontal: 4,
  },
  bottomRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 18 },
  pills: { flexDirection: "row", gap: 16, paddingLeft: 10 },
  pillWrap: { alignItems: "center", gap: 4 },
  pill: {
    width: 46,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.pill,
    borderWidth: 2,
    borderColor: colors.shellBorder,
    transform: [{ rotate: "-20deg" }],
  },
  pillPressed: { backgroundColor: colors.shellBorder },
  pillLabel: { color: colors.brand, fontSize: 8, fontWeight: "900", letterSpacing: 1 },
  speaker: { flexDirection: "row", gap: 6, transform: [{ rotate: "-20deg" }], marginRight: 18, marginBottom: 8 },
  speakerLine: { width: 5, height: 34, borderRadius: 3, backgroundColor: colors.speaker },
  brand: {
    textAlign: "center",
    marginTop: 14,
    color: colors.brand,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 3,
  },
});
