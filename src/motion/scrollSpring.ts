/**
 * Damped spring that follows the page scroll position. It overshoots and settles,
 * which drives the "river bounce" in the shader and on the floating cards.
 * Pure math with no DOM access, so the river scene and UI both import it.
 */

export interface SpringState {
  pos: number;
  vel: number;
}

export interface SpringOptions {
  stiffness: number;
  damping: number;
}

export const DEFAULT_SPRING: SpringOptions = { stiffness: 120, damping: 14 };

export function createSpring(initial = 0): SpringState {
  return { pos: initial, vel: 0 };
}

/** Advances the spring toward `target`. `dt` is seconds; large gaps are clamped for stability. */
export function stepSpring(s: SpringState, target: number, dt: number, opts: SpringOptions = DEFAULT_SPRING): SpringState {
  const step = Math.min(Math.max(dt, 0), 1 / 30);
  const force = (target - s.pos) * opts.stiffness - s.vel * opts.damping;
  s.vel += force * step;
  s.pos += s.vel * step;
  return s;
}
