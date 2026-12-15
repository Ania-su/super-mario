import { useEffect, useRef } from "react";
export function useGameLoop(onTick: (deltaMs: number) => void, active: boolean): void {
  const tickRef = useRef(onTick);

  useEffect(() => {
    tickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!active) return;

    let frameId = 0;
    let last: number | null = null;

    const loop = (timestamp: number) => {
      if (last !== null) tickRef.current(timestamp - last);
      last = timestamp;
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(frameId);
  }, [active]);
}
