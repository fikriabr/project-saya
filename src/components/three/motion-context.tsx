"use client";

import { createContext, useContext } from "react";

/**
 * `false` when the visitor asked for reduced motion. Scenes then render a
 * static resting pose instead of looping animation.
 */
export const SceneMotionContext = createContext(true);

export function useSceneMotion() {
  return useContext(SceneMotionContext);
}

/** Elapsed time that freezes at a chosen resting value for reduced motion. */
export function motionTime(enabled: boolean, elapsed: number, resting = 0) {
  return enabled ? elapsed : resting;
}
