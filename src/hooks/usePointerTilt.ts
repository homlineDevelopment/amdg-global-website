/**
 * Makes a card follow the mouse or a finger: tilts it, drifts it a few px toward the
 * pointer, and moves a glare highlight. Writes CSS variables on the element the
 * handlers are attached to: --rx/--ry (tilt), --tx/--ty (drift), --gx/--gy (glare, %).
 * Touch uses touchmove, which keeps firing while the page scrolls. Updates are batched
 * to one per animation frame per card (a held finger or fast mouse fires far more
 * often), so tilting never competes with scrolling. Off under reduced motion.
 * Used by VentureCard and WorkCard.
 */
import type { PointerEvent, TouchEvent } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const TILT = 12; // degrees at the card edge
const DRIFT = 10; // px at the card edge

// Latest pointer position per card, applied on the next animation frame.
const pending = new WeakMap<HTMLElement, { x: number; y: number }>();

function schedule(el: HTMLElement, x: number, y: number) {
  const had = pending.has(el);
  pending.set(el, { x, y });
  if (had) return;
  requestAnimationFrame(() => {
    const p = pending.get(el);
    pending.delete(el);
    if (p) apply(el, p.x, p.y);
  });
}

function apply(el: HTMLElement, clientX: number, clientY: number) {
  const r = el.getBoundingClientRect();
  const px = Math.max(-0.5, Math.min(0.5, (clientX - r.left) / r.width - 0.5));
  const py = Math.max(-0.5, Math.min(0.5, (clientY - r.top) / r.height - 0.5));
  el.style.setProperty("--rx", `${(-py * TILT).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(px * TILT).toFixed(2)}deg`);
  el.style.setProperty("--tx", `${(px * DRIFT).toFixed(1)}px`);
  el.style.setProperty("--ty", `${(py * DRIFT).toFixed(1)}px`);
  el.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
  el.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
  el.classList.add("is-active");
}

function reset(el: HTMLElement) {
  pending.delete(el);
  for (const v of ["--rx", "--ry"]) el.style.setProperty(v, "0deg");
  for (const v of ["--tx", "--ty"]) el.style.setProperty(v, "0px");
  el.classList.remove("is-active");
}

export function usePointerTilt() {
  const reduced = usePrefersReducedMotion();
  if (reduced) return {};
  return {
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === "mouse") schedule(e.currentTarget, e.clientX, e.clientY);
    },
    onPointerLeave(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === "mouse") reset(e.currentTarget);
    },
    onTouchStart(e: TouchEvent<HTMLElement>) {
      const t = e.touches[0];
      if (t) schedule(e.currentTarget, t.clientX, t.clientY);
    },
    onTouchMove(e: TouchEvent<HTMLElement>) {
      const t = e.touches[0];
      if (t) schedule(e.currentTarget, t.clientX, t.clientY);
    },
    onTouchEnd(e: TouchEvent<HTMLElement>) {
      reset(e.currentTarget);
    },
    onTouchCancel(e: TouchEvent<HTMLElement>) {
      reset(e.currentTarget);
    },
  };
}
