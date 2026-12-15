import { useState, type ReactNode } from "react";
import { Image, LayoutChangeEvent, StyleSheet, View } from "react-native";
import { VIEW_ASPECT, VIEW_HEIGHT, VIEW_WIDTH } from "@/constants/config";
import { SPRITES } from "@/constants/sprites";
import type { GameState } from "@/game/types";
import AnyaSprite from "./AnyaSprite";
import BlockView from "./BlockView";
import { PeanutView, StellaView } from "./Collectibles";
import EffectsLayer from "./EffectsLayer";
import EnemyView from "./EnemyView";
import FlagView from "./FlagView";
import GroundView from "./GroundView";

interface GameWorldProps {
  state: GameState;
  children?: ReactNode;
}

export default function GameWorld({ state, children }: GameWorldProps) {
  const [size, setSize] = useState({ width: VIEW_WIDTH, height: VIEW_HEIGHT });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (Math.abs(width - size.width) > 0.5 || Math.abs(height - size.height) > 0.5) {
      setSize({ width, height });
    }
  };

  const scale = size.width / VIEW_WIDTH;
  const enemyStep = Math.floor(state.time / 180) % 2;

  return (
    <View style={styles.viewport} onLayout={onLayout}>
      <View
        style={[
          styles.world,
          {
            left: (size.width - VIEW_WIDTH) / 2,
            top: (size.height - VIEW_HEIGHT) / 2,
            transform: [{ scale }],
          },
        ]}
      >
        <Image source={SPRITES.background} style={[StyleSheet.absoluteFillObject, { width: VIEW_WIDTH, height: VIEW_HEIGHT }]} resizeMode="cover" />

        <GroundView />

        {state.flag && <FlagView spriteX={state.flag.spriteX} />}

        {state.pickups.map((p) => (
          <PeanutView key={p.id} x={p.x} y={p.y} w={p.w} h={p.h} />
        ))}

        {state.items.map((i) => (
          <StellaView key={i.id} x={i.x} y={i.y} w={i.w} h={i.h} />
        ))}

        {state.blocks.map((b) => (
          <BlockView key={b.id} x={b.x} y={b.y} kind={b.kind} bump={b.bump} />
        ))}

        {state.enemies.map((e) => (
          <EnemyView key={e.id} x={e.x} y={e.y} w={e.w} h={e.h} state={e.state} step={enemyStep} vx={e.vx} />
        ))}

        <AnyaSprite player={state.player} phase={state.phase} time={state.time} />
        <EffectsLayer effects={state.effects} />

        <ScreenFlash intensity={state.flash} />
      </View>

      {children}
    </View>
  );
}

function ScreenFlash({ intensity }: { intensity: number }) {
  if (intensity <= 0) return null;
  return <View pointerEvents="none" style={[styles.flash, { opacity: Math.min(0.6, intensity / 400) }]} />;
}

const styles = StyleSheet.create({
  viewport: {
    width: "100%",
    aspectRatio: VIEW_ASPECT,
    overflow: "hidden",
    backgroundColor: "#1E1230",
  },
  world: {
    position: "absolute",
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    overflow: "hidden",
  },
  flash: { ...StyleSheet.absoluteFillObject, backgroundColor: "#FFD3DC" },
});
