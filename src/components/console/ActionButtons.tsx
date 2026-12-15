import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";
import { useHold } from "./holdProps";

interface ActionButtonsProps {
  onJump: (pressed: boolean) => void;
  onSprint: (pressed: boolean) => void;
}

export default function ActionButtons({ onJump, onSprint }: ActionButtonsProps) {
  return (
    <View style={styles.container}>
      <RoundButton label="B" caption="SPRINT" color={colors.buttonB} onChange={onJump} />
      <RoundButton label="A" caption="SAUT" color={colors.buttonA} onChange={onJump} raised />
    </View>
  );
}

interface RoundButtonProps {
  label: string;
  caption: string;
  color: string;
  raised?: boolean;
  onChange: (pressed: boolean) => void;
}

function RoundButton({ label, caption, color, raised, onChange }: RoundButtonProps) {
  const { pressed, props } = useHold(onChange);
  return (
    <View style={[styles.slot, raised && styles.slotRaised]}>
      <View
        accessibilityRole="button"
        accessibilityLabel={caption}
        {...props}
        style={[styles.button, { backgroundColor: color }, pressed && styles.pressed]}
      >
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", gap: 14 },
  slot: { alignItems: "center", gap: 4 },
  slotRaised: { marginBottom: 26 },
  button: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.buttonBorder,
    shadowColor: "#491929",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 0,
    elevation: 4,
  },
  pressed: { transform: [{ scale: 0.93 }] },
  label: { color: "#ffffff", fontSize: 22, fontWeight: "900" },
  caption: { color: colors.brand, fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
});
