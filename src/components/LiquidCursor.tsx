/**
 * Liquid glass lens with the same look as the nav's glass pill, shown only over the nav bar
 * (header and its mobile menu); elsewhere it hides and the normal pointer shows.
 *
 * Mouse: it replaces the pointer (html.liquid-cursor-on hides the system cursor, see
 * styles.css). It trails the mouse on a spring, stretches along the direction of travel
 * and squashes across it (faster = more liquid), wobbles back to round when the mouse
 * stops, and presses in on click. Over the nav bar's controls it flows into that element's shape
 * (other buttons are left without glass): it snaps to it and morphs to its
 * size and corner radius, drifting a little with the mouse. Over a nav link it becomes
 * the nav's glass pill (the nav's own pill stands down). Over
 * text boxes it fades out and the normal text cursor shows. While a dialog is open the
 * system cursor comes back (dialogs sit above the bubble).
 *
 * Touch: a larger bubble appears under the finger while it is on the screen, follows it
 * with the same stretch (also while the page scrolls, as touch events keep firing), and
 * melts away when the finger lifts. Pressing a button it takes the button's shape, and
 * dragging over the open mobile menu it merges into a glass pill on the link under it.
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
/** Clickable things the bubble takes the shape of. */
const CLICKABLE = "a, button, [role='button'], label.pill, summary, select, input[type='checkbox'], input[type='radio'], input[type='submit'], input[type='button']";
const SHAPE_MAX_W = 460; // px: bigger clickables (whole-card links) keep the bubble instead
const SHAPE_MAX_H = 150;
const SHAPE_PAD = 8; // px of glass around the element
const SHAPE_PULL = 0.1; // how far the shaped glass drifts toward the pointer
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
    let mode = ""; // "", "shape", "text" or "nav"
    let navLink: Element | null = null;
    const last = { x: -200, y: -200, touch: false };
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
      // Shaped to a button or the nav pill: stretch less, so the shape holds.
      const s = Math.min(MAX_STRETCH, speed * STRETCH) * (mode === "nav" || mode === "shape" ? 0.35 : 1);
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
    /** Glass size and corner radius while it has taken an element's shape. */
    function setShape(owner: Element | null, w = 0, h = 0, radius = "999px") {
      if (owner === navLink) return;
      navLink = owner;
      if (owner) {
        el!.style.setProperty("--gw", `${w.toFixed(1)}px`);
        el!.style.setProperty("--gh", `${h.toFixed(1)}px`);
        el!.style.setProperty("--gr", radius);
      } else {
        el!.style.removeProperty("--gw");
        el!.style.removeProperty("--gh");
        el!.style.removeProperty("--gr");
      }
    }
    /** The element's corner radius, grown by the padding so the glass hugs it evenly. */
    function radiusOf(node: Element, r: DOMRect): string {
      const px = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
      const full = px >= Math.min(r.width, r.height) / 2 - 1;
      return full ? "999px" : `${(px + SHAPE_PAD / 2).toFixed(1)}px`;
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
      last.x = x;
      last.y = y;
      last.touch = touch;
      // The bubble lives only in the nav bar (and the open mobile menu, which is inside it);
      // everywhere else it hides and the normal system pointer shows.
      if (!t?.closest?.(".site-header")) {
        document.documentElement.classList.remove("liquid-cursor-on");
        if (shown) {
          shown = false;
          el!.classList.remove("is-on");
        }
        setShape(null);
        setMode("");
        return;
      }
      if (!touch) document.documentElement.classList.add("liquid-cursor-on");
      const typing = !!t?.closest?.(TEXT_FIELD);
      // Nav: the desktop nav, or the open mobile menu.
      const navA = t?.closest?.(".site-header .nav a") ?? null;
      const nav = navA && (wideNav.matches || !!navA.closest(".menu-open")) ? navA : null;
      // Any other clickable element of a sensible size.
      let shape: Element | null = null;
      let r: DOMRect | null = null;
      if (nav) {
        r = nav.getBoundingClientRect();
      } else if (!typing) {
        const c = t?.closest?.(CLICKABLE) ?? null;
        // A wrapped checkbox/radio: take the shape of its visible label instead.
        const owner = c?.matches("input") ? c.closest("label") ?? c : c;
        // Only the nav bar's own controls take the glass shape; other buttons stay glass-free.
        if (owner && owner.closest(".site-header")) {
          const b = owner.getBoundingClientRect();
          if (b.width > 0 && b.width <= SHAPE_MAX_W && b.height <= SHAPE_MAX_H) {
            shape = owner;
            r = b;
          }
        }
      }
      if (r && (nav || shape)) {
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const pull = nav ? NAV_PULL : SHAPE_PULL;
        target.x = cx + (x - cx) * pull;
        target.y = cy + (y - cy) * pull;
        const owner = nav ?? shape!;
        if (owner !== navLink) {
          // New element (sizes are read once per element, not per mouse move).
          if (nav && wideNav.matches) setShape(nav, r.width + NAV_PILL_PAD, NAV_PILL_H); // pill a bit wider than the word
          else if (nav) setShape(nav, r.width, r.height, radiusOf(nav, r)); // mobile menu: the whole row
          else setShape(owner, r.width + SHAPE_PAD, r.height + SHAPE_PAD, radiusOf(owner, r));
        }
      } else {
        target.x = x;
        target.y = y;
        setShape(null);
      }
      setMode(nav ? "nav" : shape ? "shape" : typing ? "text" : "");
      show(x, y);
      kick();
    }
    /** Scrolling moves things under a still mouse: re-check what is under it. */
    function onScroll() {
      if (!shown || last.touch) return;
      moveTo(last.x, last.y, document.elementFromPoint(last.x, last.y), false);
    }

    // ---- Mouse ----
    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      el!.classList.remove("is-touch");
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
        setShape(null);
        setMode("");
      }, TOUCH_HIDE_MS);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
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
      window.removeEventListener("scroll", onScroll);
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
