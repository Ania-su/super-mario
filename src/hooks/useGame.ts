import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { LOOP } from "@/constants/config";
import { stepGame } from "@/game/engine";
import { createGameState } from "@/game/state";
import type { FrameInput, GameState } from "@/game/types";
import { useGameLoop } from "./useGameLoop";

export interface GameControls {
  setLeft: (pressed: boolean) => void;
  setRight: (pressed: boolean) => void;
  setJump: (pressed: boolean) => void;
  setSprint: (pressed: boolean) => void;
  start: () => void;
  restart: () => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
}

const RUNNING_PHASES = new Set<GameState["phase"]>(["playing", "dying", "flag"]);

export default function useGame(): { state: GameState; controls: GameControls; best: number } {
  const [state, setState] = useState<GameState>(() => createGameState("ready"));
  const [best, setBest] = useState(0);

  const stateRef = useRef(state);
  const held = useRef({ left: false, right: false, jump: false, sprint: false });
  const jumpQueued = useRef(false);
  const accumulator = useRef(0);

  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const releaseInputs = useCallback(() => {
    held.current = { left: false, right: false, jump: false, sprint: false };
    jumpQueued.current = false;
    accumulator.current = 0;
  }, []);

  const tick = useCallback(
    (deltaMs: number) => {
      accumulator.current += Math.min(deltaMs, LOOP.MAX_FRAME_MS);
      let next = stateRef.current;
      let stepped = false;

      while (accumulator.current >= LOOP.STEP_MS) {
        const input: FrameInput = { ...held.current, jumpPressed: jumpQueued.current };
        jumpQueued.current = false;
        next = stepGame(next, input, LOOP.STEP_MS / 1000);
        accumulator.current -= LOOP.STEP_MS;
        stepped = true;
      }

      if (stepped) commit(next);
    },
    [commit],
  );

  useGameLoop(tick, RUNNING_PHASES.has(state.phase));

  useEffect(() => {
    if (state.phase === "gameOver" || state.phase === "won") {
      setBest((previous) => Math.max(previous, state.score));
    }
  }, [state.phase, state.score]);

  const controls = useMemo<GameControls>(() => {
    const newGame = () => {
      releaseInputs();
      commit(createGameState("playing"));
    };
    const pause = () => {
      const current = stateRef.current;
      if (current.phase !== "playing") return;
      releaseInputs();
      commit({ ...current, phase: "paused" });
    };
    const resume = () => {
      const current = stateRef.current;
      if (current.phase !== "paused") return;
      releaseInputs();
      commit({ ...current, phase: "playing" });
    };

    return {
      setLeft: (pressed) => {
        held.current.left = pressed;
      },
      setRight: (pressed) => {
        held.current.right = pressed;
      },
      setJump: (pressed) => {
        if (pressed && !held.current.jump) jumpQueued.current = true;
        held.current.jump = pressed;
      },
      setSprint: (pressed) => {
        held.current.sprint = pressed;
      },
      start: () => {
        const { phase } = stateRef.current;
        if (phase === "ready" || phase === "won" || phase === "gameOver") newGame();
      },
      restart: newGame,
      pause,
      resume,
      toggle: () => {
        const { phase } = stateRef.current;
        if (phase === "playing") pause();
        else if (phase === "paused") resume();
        else if (phase === "ready" || phase === "won" || phase === "gameOver") newGame();
      },
    };
  }, [commit, releaseInputs]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (status !== "active") controls.pause();
    });
    return () => subscription.remove();
  }, [controls]);

  return { state, controls, best };
}
