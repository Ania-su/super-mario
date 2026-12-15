import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";
import { useHold } from "./holdProps";

interface DPadProps {
  onLeft: (pressed: boolean) => void;
  onRight: (pressed: boolean) => void;
  onUp: (pressed: boolean) => void;
}

const SIZE = 44;

interface ArrowProps {
  label: string;
  style: object;
  onChange?: (pressed: boolean) => void;
}

const noop = () => {};

function Arrow({ label, style, onChange }: ArrowProps) {
  const { pressed, props } = useHold(onChange ?? noop);
  return (
    <View
      accessibilityRole={onChange ? "button" : undefined}
      {...(onChange ? props : null)}
      style={[styles.arm, style, pressed && styles.armPressed]}
    >
      <Text style={styles.arrow}>{label}</Text>
    </View>
  );
}

export default function DPad({ onLeft, onRight, onUp }: DPadProps) {
  return (
    <View style={styles.container}>
      <Arrow label="▲" style={styles.up} onChange={onUp} />
      <Arrow label="◀" style={styles.left} onChange={onLeft} />
      <Arrow label="▶" style={styles.right} onChange={onRight} />
      <Arrow label="▼" style={styles.down} />
      <View style={styles.center}>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SIZE * 3, height: SIZE * 3 },
  arm: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
    backgroundColor: colors.dpad,
    borderWidth: 2,
    borderColor: colors.dpadBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  armPressed: { backgroundColor: "#E9B075" },
  up: { top: 0, left: SIZE, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  down: { bottom: 0, left: SIZE, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 },
  left: { left: 0, top: SIZE, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
  right: { right: 0, top: SIZE, borderTopRightRadius: 12, borderBottomRightRadius: 12 },
  center: {
    position: "absolute",
    top: SIZE,
    left: SIZE,
    width: SIZE,
    height: SIZE,
    backgroundColor: colors.dpad,
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: { color: colors.dpadArrow, fontSize: 18 },
});
