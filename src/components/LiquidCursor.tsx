/**
 * Liquid glass lens that follows the mouse across the whole site, with the same look
 * as the nav's glass pill. It trails the pointer on a spring, stretches along the
 * direction of travel and squashes across it (faster = more liquid), wobbles back to
 * round when the mouse stops, and swells over links and buttons. It replaces the mouse
 * pointer (html.liquid-cursor-on hides the system cursor, see styles.css), so it follows
 * closely. Over a nav link it flows into the nav's glass pill: it snaps to the link and
 * morphs into a pill the link's size (the nav's own pill is hidden while the bubble is
 * on), drifting a little with the mouse; moving along the nav it slides and stretches
 * from link to link. Over text boxes it fades out and the normal text cursor shows.
 * While a dialog is open the system cursor comes back (dialogs sit above the bubble).
 *
 * Mouse only: off on touch screens and under reduced motion. One rAF loop that writes
 * a single transform (and a class on hover changes), and sleeps once the lens settles.
 * pointer-events: none, so it never blocks a click. Mounted once in App.tsx.
 */
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const SIZE = 46; // px, matches .liquid-cursor in styles.css
const STIFF = 0.38; // how fast the lens catches up (0..1 per frame): close, as it is the pointer
const DAMP = 0.55; // velocity kept each frame: lower = less wobble
const STRETCH = 0.012; // stretch per px/frame of speed
const MAX_STRETCH = 0.75;
const INTERACTIVE = "a, button, [role='button'], input, select, textarea, label.pill, summary";
/** Typing fields: the normal text cursor shows there instead of the bubble. */
const TEXT_FIELD = "textarea, [contenteditable=''], [contenteditable='true'], input:not([type='radio']):not([type='checkbox']):not([type='button']):not([type='submit']):not([type='reset']):not([type='range']):not([type='color']):not([type='file'])";
const NAV_PILL_H = 37.6; // px, the nav pill's height (2.35rem)
const NAV_PILL_PAD = 24; // px added to the link's width
const NAV_PULL = 0.12; // how far the merged pill drifts toward the mouse

export default function LiquidCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200, vx: 0, vy: 0 };
    let shown = false;
    let mode = ""; // "", "big", "text" or "nav"
    let navLink: Element | null = null;
    const wideNav = window.matchMedia("(min-width: 961px)");
    let raf = 0;
    let angle = 0;

    function frame() {
      raf = 0;
      pos.vx = (pos.vx + (target.x - pos.x) * STIFF) * DAMP;
      pos.vy = (pos.vy + (target.y - pos.y) * STIFF) * DAMP;
      pos.x += pos.vx;
      pos.y += pos.vy;
      const speed = Math.hypot(pos.vx, pos.vy);
      if (speed > 0.4) angle = Math.atan2(pos.vy, pos.vx);
      // Merged into the nav pill: stretch less, so the pill keeps its shape.
      const s = Math.min(MAX_STRETCH, speed * STRETCH) * (mode === "nav" ? 0.35 : 1);
      // Stretch along travel, squash across it (area stays roughly the same). Built as
      // one matrix (rotate, scale, rotate back) so the highlights stay upright.
      const sx = 1 + s;
      const sy = 1 / (1 + s * 0.8);
      const c = Math.cos(angle);
      const n = Math.sin(angle);
      const m00 = c * c * sx + n * n * sy;
      const m11 = n * n * sx + c * c * sy;
      const m01 = c * n * (sx - sy);
      el!.style.transform =
        `matrix(${m00.toFixed(4)}, ${m01.toFixed(4)}, ${m01.toFixed(4)}, ${m11.toFixed(4)}, ` +
        `${(pos.x - SIZE / 2).toFixed(1)}, ${(pos.y - SIZE / 2).toFixed(1)})`;
      const settled = speed < 0.05 && Math.abs(target.x - pos.x) < 0.3 && Math.abs(target.y - pos.y) < 0.3;
      if (!settled) raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const t = e.target as Element | null;
      const link = wideNav.matches ? t?.closest?.(".site-header .nav a") ?? null : null;
      const next = link ? "nav" : t?.closest?.(TEXT_FIELD) ? "text" : t?.closest?.(INTERACTIVE) ? "big" : "";
      if (link) {
        // Snap to the link, drifting slightly toward the mouse.
        const r = link.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        target.x = cx + (e.clientX - cx) * NAV_PULL;
        target.y = cy + (e.clientY - cy) * NAV_PULL;
        if (link !== navLink) {
          navLink = link;
          el!.style.setProperty("--gw", `${(r.width + NAV_PILL_PAD).toFixed(1)}px`);
          el!.style.setProperty("--gh", `${NAV_PILL_H}px`);
        }
      } else {
        target.x = e.clientX;
        target.y = e.clientY;
        if (navLink) {
          navLink = null;
          el!.style.removeProperty("--gw");
          el!.style.removeProperty("--gh");
        }
      }
      if (next !== mode) {
        el!.classList.remove(`is-${mode || "plain"}`);
        mode = next;
        el!.classList.add(`is-${mode || "plain"}`);
      }
      if (!shown) {
        // Appear where the mouse is, without flying in from the corner.
        pos.x = target.x;
        pos.y = target.y;
        shown = true;
        el!.classList.add("is-on");
        document.documentElement.classList.add("liquid-cursor-on");
      }
      kick();
    }
    function onLeave() {
      shown = false;
      el!.classList.remove("is-on");
    }
    function onDown() {
      el!.classList.add("is-press");
    }
    function onUp() {
      el!.classList.remove("is-press");
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("liquid-cursor-on");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="liquid-cursor" aria-hidden="true">
      <span className="liquid-cursor-glass" />
    </div>
  );
}
