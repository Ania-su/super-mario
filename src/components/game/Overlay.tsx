import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SPRITES } from "@/constants/sprites";
import { SCREEN_COUNT } from "@/game/level";
import type { GameState } from "@/game/types";
import type { GameControls } from "@/hooks/useGame";
import { colors } from "@/theme";

interface OverlayProps {
  state: GameState;
  controls: GameControls;
  best: number;
}

export default function Overlay({ state, controls, best }: OverlayProps) {
  switch (state.phase) {
    case "ready":
      return (
        <Panel key="ready">
          <Text style={styles.title}>SUPER ANYA</Text>
          <Text style={styles.text}>START</Text>
          <Button label="PLAY" onPress={controls.start} />
        </Panel>
      );

    case "paused":
      return (
        <Panel key="paused">
          <Text style={styles.title}>PAUSE</Text>
          <Button label="RESUME" onPress={controls.resume} />
          <Button label="RESTART" onPress={controls.restart} variant="secondary" />
        </Panel>
      );

    case "gameOver":
      return <GameOverPanel state={state} best={best} onRetry={controls.restart} />;

    case "won":
      return (
        <Panel key="won">
          <Text style={styles.title}>LEVEL COMPLETE !</Text>
          <View style={styles.statsRow}>
            <Stat label="BONUS" value={`+${state.flagBonus}`} />
            <Stat label="SCORE" value={String(state.score)} />
            <Stat label="PEANUTS" value={String(state.peanuts)} />
          </View>
          <Button label="RESTART" onPress={controls.restart} />
        </Panel>
      );

    default:
      return null;
  }
}

function GameOverPanel({ state, best, onRetry }: { state: GameState; best: number; onRetry: () => void }) {
  const isRecord = state.score > 0 && state.score >= best;

  return (
    <Panel key="gameOver" dark>
      <Text style={styles.gameOver}>GAME OVER</Text>
      <Text style={styles.text}>Oh nooooo !</Text>

      <View style={styles.statsRow}>
        <Stat label="SCORE" value={String(state.score)} />
        <Stat label="PEANUTS" value={String(state.peanuts)} />
        <Stat label="LEVEL" value={`${state.screenIndex + 1}/${SCREEN_COUNT}`} />
      </View>

      {isRecord ? (
        <Text style={styles.record}>★ NEW RECORD ★</Text>
      ) : (
        <Text style={styles.hint}>Record : {best}</Text>
      )}

      <Button label="RESTART" onPress={onRetry} />
    </Panel>
  );
}

function Panel({ children, dark }: { children: ReactNode; dark?: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [progress]);

  return (
    <Animated.View
      style={[
        styles.panel,
        dark && styles.panelDark,
        {
          opacity: progress,
          transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Button({
  label,
  onPress,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "secondary" && styles.buttonSecondary,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.buttonText, variant === "secondary" && styles.buttonTextSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 16,
    height: "100%",
  },
  panelDark: { backgroundColor: "rgba(34, 14, 24, 0.9)" },
  title: { color: colors.overlayTitle, fontSize: 24, fontWeight: "900", letterSpacing: 2, textAlign: "center" },
  gameOver: {
    color: colors.overlayTitle,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 3,
    textAlign: "center",
    textShadowColor: "#E8517F",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  text: { color: colors.overlayText, fontSize: 12, fontWeight: "700", textAlign: "center" },
  hint: { color: colors.hudAccent, fontSize: 10, fontWeight: "800", letterSpacing: 1, textAlign: "center" },
  record: { color: "#FFD76A", fontSize: 12, fontWeight: "900", letterSpacing: 2 },
  rip: { width: 64, height: 64 },
  pauseIcon: { color: colors.overlayTitle, fontSize: 20, letterSpacing: 2 },
  statsRow: { flexDirection: "row", gap: 8, marginTop: 2 },
  stat: {
    minWidth: 62,
    alignItems: "center",
    backgroundColor: "rgba(255, 244, 230, 0.12)",
    borderColor: "rgba(255, 201, 214, 0.45)",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  statValue: { color: colors.hudText, fontSize: 15, fontWeight: "900", fontVariant: ["tabular-nums"] },
  statLabel: { color: colors.hudAccent, fontSize: 7, fontWeight: "800", letterSpacing: 1, marginTop: 1 },
  button: {
    minWidth: 130,
    alignItems: "center",
    marginTop: 4,
    backgroundColor: colors.buttonA,
    borderColor: colors.buttonBorder,
    borderWidth: 2,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 7,
  },
  buttonSecondary: { backgroundColor: "transparent", borderColor: colors.hudAccent, marginTop: 0 },
  buttonPressed: { transform: [{ scale: 0.95 }] },
  buttonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900", letterSpacing: 2 },
  buttonTextSecondary: { color: colors.hudAccent, fontSize: 11 },
});
