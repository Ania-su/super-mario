
import { memo } from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import { GROUND_HEIGHT } from "@/constants/config";
import { SPRITES } from "@/constants/sprites";

function GroundView() {
  const { width } = useWindowDimensions();

  return (
    <View pointerEvents="none" style={styles.container}>
      <Image
        source={SPRITES.ground}
        style={{ width, height: GROUND_HEIGHT }}
        resizeMode="stretch"
      />
    </View>
  );
}

export default memo(GroundView);

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    bottom: 0,
    height: GROUND_HEIGHT,
  },
});

