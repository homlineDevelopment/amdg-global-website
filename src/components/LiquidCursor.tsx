/**
 * Liquid glass lens with the same look as the nav's glass pill, on every device.
 *
 * Mouse: it replaces the pointer (html.liquid-cursor-on hides the system cursor, see
 * styles.css). It trails the mouse on a spring, stretches along the direction of travel
 * and squashes across it (faster = more liquid), wobbles back to round when the mouse
 * stops, swells over links and buttons, and presses in on click. Over a nav link it
 * flows into the nav's glass pill: it snaps to the link and morphs into a pill the
 * link's size (the nav's own pill stands down), drifting a little with the mouse. Over
 * text boxes it fades out and the normal text cursor shows. While a dialog is open the
 * system cursor comes back (dialogs sit above the bubble).
 *
 * Touch: a larger bubble appears under the finger while it is on the screen, follows it
 * with the same stretch (also while the page scrolls, as touch events keep firing), and
 * melts away when the finger lifts. Dragging over the open mobile menu, it merges into
 * a glass pill on the link under the finger.
 *
 * Off under reduced motion. One rAF loop that writes a single transform (and a class on
 * changes), and sleeps once the lens settles. pointer-events: none, so it never blocks
 * a tap or click. Mounted once in App.tsx.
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
const NAV_PILL_H = 37.6; // px, the desktop nav pill's height (2.35rem)
const NAV_PILL_PAD = 24; // px added to a desktop nav link's width
const NAV_PULL = 0.12; // how far the merged pill drifts toward the pointer
const TOUCH_HIDE_MS = 260; // after the finger lifts, before the bubble melts away

export default function LiquidCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const target = { x: -200, y: -200 };
    const pos = { x: -200, y: -200, vx: 0, vy: 0 };
    let shown = false;
    let raf = 0;
    let angle = 0;
    let mode = ""; // "", "big", "text" or "nav"
    let navLink: Element | null = null;
    let touchTimer = 0;
    const wideNav = window.matchMedia("(min-width: 961px)");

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
    function setMode(next: string) {
      if (next === mode) return;
      el!.classList.remove(`is-${mode || "plain"}`);
      mode = next;
      el!.classList.add(`is-${mode || "plain"}`);
    }
    function setNavLink(link: Element | null, w = 0, h = 0) {
      if (link === navLink) return;
      navLink = link;
      if (link) {
        el!.style.setProperty("--gw", `${w.toFixed(1)}px`);
        el!.style.setProperty("--gh", `${h.toFixed(1)}px`);
      } else {
        el!.style.removeProperty("--gw");
        el!.style.removeProperty("--gh");
      }
    }
    function show(x: number, y: number) {
      if (shown) return;
      // Appear where the pointer is, without flying in from the corner.
      pos.x = x;
      pos.y = y;
      pos.vx = pos.vy = 0;
      shown = true;
      el!.classList.add("is-on");
    }

    /** Moves the lens toward (x, y); `t` is the element under the pointer. */
    function moveTo(x: number, y: number, t: Element | null, touch: boolean) {
      // Desktop nav, or the open mobile menu under a finger.
      const link = touch || wideNav.matches ? t?.closest?.(".site-header .nav a") ?? null : null;
      const usable = link && (wideNav.matches || !!link.closest(".menu-open")) ? link : null;
      if (usable) {
        const r = usable.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        target.x = cx + (x - cx) * NAV_PULL;
        target.y = cy + (y - cy) * NAV_PULL;
        // Desktop: a pill a little wider than the word. Mobile menu: the whole row.
        if (wideNav.matches) setNavLink(usable, r.width + NAV_PILL_PAD, NAV_PILL_H);
        else setNavLink(usable, r.width, r.height);
      } else {
        target.x = x;
        target.y = y;
        setNavLink(null);
      }
      const typing = !!t?.closest?.(TEXT_FIELD);
      setMode(usable ? "nav" : typing ? "text" : !touch && t?.closest?.(INTERACTIVE) ? "big" : "");
      show(x, y);
      kick();
    }

    // ---- Mouse ----
    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      el!.classList.remove("is-touch");
      document.documentElement.classList.add("liquid-cursor-on");
      moveTo(e.clientX, e.clientY, e.target as Element | null, false);
    }
    function onLeave() {
      shown = false;
      el!.classList.remove("is-on");
    }
    function onDown(e: PointerEvent) {
      if (e.pointerType === "mouse") el!.classList.add("is-press");
    }
    function onUp() {
      el!.classList.remove("is-press");
    }

    // ---- Touch ----
    function onTouch(e: TouchEvent) {
      const p = e.touches[0];
      if (!p) return;
      clearTimeout(touchTimer);
      // A touch device in use: give the mouse pointer back if it was hidden.
      document.documentElement.classList.remove("liquid-cursor-on");
      el!.classList.add("is-touch");
      // touch targets stay on the first element: find what is under the finger now.
      moveTo(p.clientX, p.clientY, document.elementFromPoint(p.clientX, p.clientY), true);
    }
    function onTouchEnd(e: TouchEvent) {
      if (e.touches.length) return;
      el!.classList.remove("is-press");
      clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => {
        onLeave();
        setNavLink(null);
        setMode("");
      }, TOUCH_HIDE_MS);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(touchTimer);
      document.documentElement.classList.remove("liquid-cursor-on");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="liquid-cursor" aria-hidden="true">
      <span className="liquid-cursor-glass" />
    </div>
  );
}
