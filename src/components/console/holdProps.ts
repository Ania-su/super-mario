import { useState } from "react";

export function useHold(onChange: (pressed: boolean) => void) {
  const [pressed, setPressed] = useState(false);

  const set = (value: boolean) => {
    setPressed(value);
    onChange(value);
  };
  const down = () => set(true);
  const up = () => set(false);

  return {
    pressed,
    props: {
      onTouchStart: down,
      onTouchEnd: up,
      onTouchCancel: up,
      onPointerDown: down,
      onPointerUp: up,
      onPointerCancel: up,
      onPointerLeave: up,
    },
  };
}