import { useSyncExternalStore } from "react";
import type { MarkerId } from "./layout";

/** Mutable per-frame world state (read in useFrame / rAF, never triggers renders). */
export const world = {
  car: { x: 0, z: 4, heading: Math.PI, speed: 0 },
  input: { up: false, down: false, left: false, right: false, brake: false },
  driving: false,
  nearby: null as MarkerId | null,
};

export function resetCar() {
  Object.assign(world.car, { x: 0, z: 4, heading: Math.PI, speed: 0 });
}

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setNearby(id: MarkerId | null) {
  if (world.nearby === id) return;
  world.nearby = id;
  listeners.forEach((l) => l());
}

/** React hook: re-renders only when the nearby marker changes. */
export function useNearby() {
  return useSyncExternalStore(subscribe, () => world.nearby, () => null);
}
