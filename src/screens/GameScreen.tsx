import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Console from "@/components/console/Console";
import GameWorld from "@/components/game/GameWorld";
import Hud from "@/components/game/Hud";
import Overlay from "@/components/game/Overlay";
import { SCREEN_COUNT } from "@/game/level";
import useGame from "@/hooks/useGame";
import { colors } from "@/theme";

export default function GameScreen() {
  const { state, controls, best } = useGame();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>SUPER-ANYA</Text>

      <Console controls={controls}>
        <GameWorld state={state}>
          <Hud
            score={state.score}
            peanuts={state.peanuts}
            lives={state.lives}
            powered={state.player.powered}
            screen={state.screenIndex + 1}
            screenCount={SCREEN_COUNT}
          />
          <Overlay state={state} controls={controls} best={best} />
        </GameWorld>
      </Console>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.page,
    paddingHorizontal: 16,
    gap: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 4,
    color: colors.title,
    textShadowColor: colors.titleShadow,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
});
