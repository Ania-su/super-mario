import type { ImageSourcePropType } from "react-native";

export const SPRITES = {

  background: require("../../assets/images/cute-sky.png"),
  ground: require("../../assets/images/ground.png"),

  anya: {
    still: require("../../assets/images/anya-still.png"),
    left: require("../../assets/images/anya-left.png"),
    right: require("../../assets/images/anya-right.png"),
    jump: require("../../assets/images/anya-jump.png"),
    fall: require("../../assets/images/anya-fall.png"),
    sprint: require("../../assets/images/anya-sprint.png"),
    rip: require("../../assets/images/rip-anya.png"),
    victory: require("../../assets/images/anya-victory.png"),
  },

  block: {
    brick: require("../../assets/images/bloc.png"),
    bonus: require("../../assets/images/bonus-bloc.png"),
  },

  ennemi: {
    normal: require("../../assets/images/ennemi.png"),
    crushed: require("../../assets/images/ennemi-crushed.png"),
  },
  
  stella: require("../../assets/images/stella.png"),
  peanut: require("../../assets/images/peanut.png"),
  flag: require("../../assets/images/flag.png"),

} satisfies Record<string, ImageSourcePropType | Record<string, ImageSourcePropType>
>;
