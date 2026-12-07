/**
 * Tiny event channel to the water scene, so UI code (the intro transition) can ask the
 * lake to go still and drop water into it without holding a reference to the scene.
 * RiverScene subscribes; Intro.tsx dispatches.
 */
export type WaterEvent =
  | { type: "calm"; amount: number; seconds: number } // amount 0..1 of normal swell
  | { type: "drop"; x: number; y: number; strength: number; radius: number }; // screen px

type Listener = (e: WaterEvent) => void;
const listeners = new Set<Listener>();

export const waterBus = {
  on(fn: Listener): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  emit(e: WaterEvent): void {
    listeners.forEach((fn) => fn(e));
  },
};
