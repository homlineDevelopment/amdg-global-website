/**
 * Scroll-driven motion for the whole page, run once the site is shown (App.tsx).
 * Reveal style follows the portfolio at https://sijomonps.github.io/ (framer-motion
 * whileInView, once: false), rebuilt here with IntersectionObserver + CSS:
 *
 * - [data-anim] elements get .in while on screen and lose it when they leave, so
 *   the reveal replays on every pass. Variants are styled in styles.css: head, sub,
 *   block, item, rail (staggered cards).
 * - List items (values, checklist, timeline, panels, contact lines) are tagged
 *   data-anim="item" with --i for a stagger.
 * - Card grids (.card-grid): cards slide sideways with scroll; --shift (-1..1) and
 *   --gdir (±1) per grid, --i per card.
 * - Paragraphs: .scroll-text gets --p (0..1) as it moves up the screen (words light
 *   up in turn); paragraphs (.prose > p, .scroll-text, .lead-text) also get the
 *   "text" rise-in reveal.
 * - Hero: --hero (0..1) as the first screen scrolls away, for a parallax fade.
 * - Root: --scroll (0..1) for the progress bar.
 *
 * Adds .motion to <html> while active: hidden start states only apply under it, so
 * content is never stuck hidden. Off under reduced motion.
 */
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const TEXT_SELECTOR = ".prose > p, .scroll-text, .lead-text, .join > .section-intro, .founder .prose > p";
const ITEM_SELECTOR = ".values > li, .checklist > li, .timeline > li, .grid-2 > .panel, .contact-details > p, .section .empty";

export function useScrollMotion(enabled: boolean): void {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!enabled || reduced) return;
    const root = document.documentElement;
    const grids = Array.from(document.querySelectorAll<HTMLElement>(".card-grid"));
    const hero = document.querySelector<HTMLElement>(".hero");

    grids.forEach((g, n) => {
      g.style.setProperty("--gdir", n % 2 === 0 ? "1" : "-1");
      Array.from(g.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
    });

    const items = Array.from(document.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    items.forEach((el) => {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [el];
      el.style.setProperty("--i", String(siblings.indexOf(el)));
      el.dataset.anim = "item";
    });

    const texts = Array.from(document.querySelectorAll<HTMLElement>(TEXT_SELECTOR)).filter((el) => !el.closest("[data-anim]"));
    texts.forEach((el) => (el.dataset.anim = "text"));
    const scrollTexts = Array.from(document.querySelectorAll<HTMLElement>(".scroll-text"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("in", e.isIntersecting);
      },
      { threshold: 0.15, rootMargin: "-40px 0px -60px 0px" },
    );
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
    targets.forEach((el) => io.observe(el));
    root.classList.add("motion");

    let raf = 0;
    function update() {
      raf = 0;
      const vh = window.innerHeight;
      for (const g of grids) {
        const r = g.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        // 0 when the grid's centre is at the middle of the screen, ±1 a screen away.
        const shift = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
        g.style.setProperty("--shift", shift.toFixed(3));
        g.style.setProperty("--shift-abs", Math.abs(shift).toFixed(3));
      }
      for (const t of scrollTexts) {
        const r = t.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        // 0 as the paragraph enters at the bottom, 1 once its top reaches ~35% of the screen.
        const p = Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.6)));
        t.style.setProperty("--p", p.toFixed(3));
      }
      if (hero) hero.style.setProperty("--hero", Math.min(1, window.scrollY / (vh * 0.9)).toFixed(3));
      const max = root.scrollHeight - vh;
      root.style.setProperty("--scroll", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
      root.classList.remove("motion");
      targets.forEach((el) => el.classList.remove("in"));
      items.forEach((el) => delete el.dataset.anim);
      texts.forEach((el) => delete el.dataset.anim);
    };
  }, [enabled, reduced]);
}
