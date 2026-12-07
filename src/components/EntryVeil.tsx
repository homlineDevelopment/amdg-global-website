/**
 * Entry animation on arriving at the site: a full-screen fluid veil (FluidVeil from
 * "@/motion/fluidVeil") that currents sweep open in about 3 seconds, revealing the
 * page underneath. A random preset each time (vortex, tidal sweep, or bloom).
 * - Moving the cursor or a finger over it wipes it away locally; a tap, click, or
 *   Escape opens it quickly.
 * - Always finished within about 4.5 s, even on slow devices.
 * - Shown once per browser session (sessionStorage), and never under reduced motion.
 * - onReveal fires once the screen is about half open (the intro starts animating);
 *   onDone after it has faded out.
 * Mounted by App.tsx above everything else.
 */
import { useEffect, useRef } from "react";
import { FluidVeil, VEIL_PRESETS } from "@/motion/fluidVeil";
import type { Theme } from "@/hooks/useTheme";

const SEEN_KEY = "amdg-entry-seen";

/** Whether the entry animation should play on this visit. */
export function shouldPlayEntry(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(SEEN_KEY) !== "1";
  } catch {
    return true;
  }
}

export default function EntryVeil({ theme, onReveal, onDone }: { theme: Theme; onReveal: () => void; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };
  const themeAtStart = useRef(theme);

  useEffect(() => {
    const canvas = canvasRef.current!;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Storage unavailable: it simply plays again next time.
    }
    let veil: FluidVeil;
    try {
      const preset = VEIL_PRESETS[Math.floor(Math.random() * VEIL_PRESETS.length)];
      veil = new FluidVeil(canvas, preset, themeAtStart.current);
    } catch {
      cb.current.onReveal();
      cb.current.onDone();
      return;
    }

    let raf = 0;
    const start = performance.now();
    let last = start;
    let revealed = false;
    let fading = false;
    let fadeTimer = 0;
    const pointer = { x: -1, y: -1 };

    function finish() {
      if (fading) return;
      fading = true;
      if (!revealed) {
        revealed = true;
        cb.current.onReveal();
      }
      canvas.classList.add("is-done");
      fadeTimer = window.setTimeout(() => cb.current.onDone(), 450);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      // Real-time limits: on slow devices simulated time lags, so speed up after 3.2 s
      // and finish by 4.5 s whatever the frame rate.
      const wall = (now - start) / 1000;
      if (wall > 3.2) veil.rush();
      const done = veil.step(dt) || wall > 4.5;
      veil.render();
      if (!revealed && veil.clearedFraction > 0.5) {
        revealed = true;
        cb.current.onReveal();
      }
      if (done) {
        cancelAnimationFrame(raf);
        finish();
      }
    }
    raf = requestAnimationFrame(frame);

    // Wipe the veil where the pointer moves, with the stroke's velocity.
    function onMove(e: PointerEvent) {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      if (pointer.x >= 0) veil.splat(x, y, 0.09, (x - pointer.x) * 60, (y - pointer.y) * 60, 0.5, 0.4);
      pointer.x = x;
      pointer.y = y;
    }
    function onSkip() {
      veil.rush();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") veil.rush();
    }
    const onResize = () => veil.resize();
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fadeTimer);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="entry-veil" aria-hidden="true" />;
}
