/**
 * Turns every on-screen logo (.logo-3d-inner, see Logo3D) toward the pointer in 3D.
 * Each logo aims at the cursor from its own position, so logos in different places
 * turn differently. On phones they follow the gyro (tilting the phone turns them, see
 * motion/gyro.ts); otherwise touch uses the finger; with no input for a moment the
 * logos sway gently on their own. One rAF loop for all logos: reads all rects first, then writes
 * --lrx/--lry on each logo only (never on <html>), and skips logos off screen.
 * Off under reduced motion. Mounted once in App.tsx.
 */
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { gyro, gyroActive, initGyro } from "@/motion/gyro";

const MAX_Y = 34; // degrees of turn left/right
const MAX_X = 26; // degrees of tilt up/down
const IDLE_MS = 2500;

export function useLogoTilt(): void {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    initGyro();
    const state = new WeakMap<Element, { x: number; y: number }>();
    const pointer = { x: 0, y: 0, last: -1e9 };
    let raf = 0;
    // Logo list and positions are cached: re-read only after a scroll or resize, or every
    // 400 ms (logos come and go with pages), not on every frame.
    let logos: HTMLElement[] = [];
    let rects: DOMRect[] = [];
    let readAt = -1e9;
    let stale = true;
    const markStale = () => (stale = true);

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tilted = gyroActive(now);
      const idle = !tilted && now - pointer.last > IDLE_MS;
      // Reads first (only when needed).
      if (stale || now - readAt > 400) {
        logos = Array.from(document.querySelectorAll<HTMLElement>(".logo-3d-inner"));
        rects = logos.map((el) => el.getBoundingClientRect());
        readAt = now;
        stale = false;
      }
      // Then writes.
      logos.forEach((el, i) => {
        const r = rects[i];
        if (r.bottom < 0 || r.top > vh || r.width === 0) return;
        let ty: number;
        let tx: number;
        if (tilted) {
          ty = gyro.x * MAX_Y;
          tx = -gyro.y * MAX_X;
        } else if (idle) {
          const phase = (r.left + r.top) * 0.01;
          ty = Math.sin(now / 1900 + phase) * 12;
          tx = Math.sin(now / 2600 + phase) * 7;
        } else {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          ty = Math.max(-1, Math.min(1, (pointer.x - cx) / (vw * 0.45))) * MAX_Y;
          tx = -Math.max(-1, Math.min(1, (pointer.y - cy) / (vh * 0.45))) * MAX_X;
        }
        const s = state.get(el) ?? { x: 0, y: 0 };
        // Already there: skip the style write (no restyle for a still logo).
        if (Math.abs(tx - s.x) < 0.02 && Math.abs(ty - s.y) < 0.02) return;
        s.x += (tx - s.x) * 0.1;
        s.y += (ty - s.y) * 0.1;
        state.set(el, s);
        el.style.setProperty("--lrx", `${s.x.toFixed(2)}deg`);
        el.style.setProperty("--lry", `${s.y.toFixed(2)}deg`);
      });
    }

    function onPointer(e: PointerEvent) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.last = performance.now();
    }
    function onTouch(e: TouchEvent) {
      const t = e.touches[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.last = performance.now();
    }
    raf = requestAnimationFrame(frame);
    window.addEventListener("scroll", markStale, { passive: true });
    window.addEventListener("resize", markStale);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", markStale);
      window.removeEventListener("resize", markStale);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [reduced]);
}
