/**
 * Scroll- and pointer-driven motion for every content page, run once the site is shown
 * (App.tsx); `routeKey` re-runs it when the page changes so new content is observed. Reveal style follows the portfolio at https://sijomonps.github.io/
 * (framer-motion whileInView, once: false), rebuilt with IntersectionObserver + CSS:
 *
 * - [data-anim] elements get .in while on screen and lose it when they leave, so the
 *   reveal replays on every pass. Variants are styled in styles.css: head, sub,
 *   block, item, text, rail.
 * - List items (values, checklist, timeline, panels, contact lines) become
 *   data-anim="item" with --i for a stagger; paragraphs become data-anim="text".
 * - .scroll-text paragraphs: --p (0..1) lights the words in turn.
 * - Hero: --hero (0..1) parallax fade, plus --sx/--sy (-1..1) spatial tilt that follows
 *   the cursor, or the gyro on phones (idle sway otherwise). The tilt stops once the
 *   hero has scrolled up under the header, so nothing moves behind the frosted glass.
 * - .scroll-bar: --scroll (0..1).
 *
 * Smoothness: one rAF loop that runs only while something is moving; all layout reads
 * happen before any style writes (no layout thrashing); variables are written on the
 * few elements that use them, never on <html>, so a frame never restyles the page.
 * Adds .motion to <html> once: hidden start states only apply under it, so content is
 * never stuck hidden. Off under reduced motion.
 */
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { gyro, gyroActive } from "@/motion/gyro";

const TEXT_SELECTOR = ".prose > p, .scroll-text, .lead-text, .join > .section-intro, .founder .prose > p";
const ITEM_SELECTOR = ".values > li, .checklist > li, .timeline > li, .grid-2 > .panel, .contact-details > p, .section .empty, .card-grid > li, .faq-list > li, .steps > li, .info-list > li, .contact-cards > li, .policy > section";

export function useScrollMotion(enabled: boolean, routeKey = ""): void {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!enabled || reduced) return;
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".hero");
    const heroInner = document.querySelector<HTMLElement>(".hero-inner");
    const bar = document.querySelector<HTMLElement>(".scroll-bar");
    const scrollTexts = Array.from(document.querySelectorAll<HTMLElement>(".scroll-text"));

    const items = Array.from(document.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    items.forEach((el) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [el];
      el.style.setProperty("--i", String(siblings.indexOf(el)));
      el.dataset.anim = "item";
    });
    const texts = Array.from(document.querySelectorAll<HTMLElement>(TEXT_SELECTOR)).filter((el) => !el.closest("[data-anim]"));
    texts.forEach((el) => (el.dataset.anim = "text"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("in", e.isIntersecting);
      },
      { threshold: 0.15, rootMargin: "-40px 0px -60px 0px" },
    );
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
    targets.forEach((el) => io.observe(el));
    root.classList.add("motion");

    // Spatial hero: pointer target and eased value (-1..1).
    const look = { tx: 0, ty: 0, x: 0, y: 0, last: -1e9 };
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let raf = 0;
    let scrollDirty = true;
    function frame(now: number) {
      raf = 0;
      const vh = window.innerHeight;
      let moving = false;

      // ---- reads ----
      const sy = window.scrollY;
      const max = root.scrollHeight - vh;
      const textRects = scrollDirty ? scrollTexts.map((t) => t.getBoundingClientRect()) : [];
      const heroVisible = sy < vh * 1.2;
      const heroLive = sy < vh * 0.25; // hero still clear of the header

      // ---- writes ----
      if (scrollDirty) {
        scrollTexts.forEach((t, i) => {
          const r = textRects[i];
          if (r.bottom < 0 || r.top > vh) return;
          t.style.setProperty("--p", Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.6))).toFixed(3));
        });
        if (hero && heroVisible) hero.style.setProperty("--hero", Math.min(1, sy / (vh * 0.9)).toFixed(3));
        bar?.style.setProperty("--scroll", max > 0 ? (sy / max).toFixed(4) : "0");
        scrollDirty = false;
      }
      // Spatial hero tilt: follow the pointer, or sway slowly when idle.
      if (heroInner && heroLive) {
        const tilted = gyroActive(now);
        const idle = !tilted && now - look.last > 3500;
        const tx = tilted ? gyro.x : idle ? Math.sin(now / 4000) * 0.5 : look.tx;
        const ty = tilted ? gyro.y : idle ? Math.sin(now / 5200) * 0.35 : look.ty;
        look.x += (tx - look.x) * 0.08;
        look.y += (ty - look.y) * 0.08;
        heroInner.style.setProperty("--sx", look.x.toFixed(4));
        heroInner.style.setProperty("--sy", look.y.toFixed(4));
        moving = true; // keeps the idle sway going while the hero is on screen
      }
      if (moving) raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function onScroll() {
      scrollDirty = true;
      kick();
    }
    function onPointer(e: PointerEvent) {
      if (!fine && e.pointerType === "mouse") return;
      look.tx = (e.clientX / window.innerWidth) * 2 - 1;
      look.ty = (e.clientY / window.innerHeight) * 2 - 1;
      look.last = performance.now();
      kick();
    }
    kick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(raf);
      io.disconnect();
      root.classList.remove("motion");
      targets.forEach((el) => el.classList.remove("in"));
      items.forEach((el) => delete el.dataset.anim);
      texts.forEach((el) => delete el.dataset.anim);
    };
  }, [enabled, reduced, routeKey]);
}
