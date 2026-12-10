/**
 * Makes every sideways card row usable on a mouse as well as a finger: drag the row
 * to scroll it. While a card row scrolls, each card turns and scales with its distance
 * from the row's centre (a flashcard carousel), set through --rp (-1..1) on every item.
 * Rows are the elements matching RAIL; touch scrolling is native (see styles.css).
 * Re-runs when the page changes (`routeKey`).
 */
import { useEffect } from "react";

const RAIL = ".work-rail, .card-grid, .programme-grid, .service-grid, .rail-row, .values, .checklist, .steps:not(.steps-sm), .contact-cards, .footer-grid";

export function useSideRails(enabled: boolean, routeKey = ""): void {
  useEffect(() => {
    if (!enabled) return;
    const cleanups: Array<() => void> = [];
    const rails = Array.from(document.querySelectorAll<HTMLElement>(RAIL));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const rail of rails) {
      // Flashcard carousel motion (card rows only, not the footer).
      if (!reduced && !rail.matches(".footer-grid")) {
        rail.classList.add("is-carousel");
        let frame = 0;
        const paint = () => {
          frame = 0;
          // A row that fits without scrolling stays flat.
          const flat = rail.scrollWidth <= rail.clientWidth + 4;
          const r = rail.getBoundingClientRect();
          const mid = r.left + r.width / 2;
          const half = Math.max(1, r.width / 2);
          for (const item of Array.from(rail.children) as HTMLElement[]) {
            const b = item.getBoundingClientRect();
            const p = flat ? 0 : Math.max(-1, Math.min(1, (b.left + b.width / 2 - mid) / half));
            item.style.setProperty("--rp", p.toFixed(3));
          }
        };
        const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
        paint();
        rail.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
        cleanups.push(() => {
          cancelAnimationFrame(frame);
          rail.removeEventListener("scroll", queue);
          window.removeEventListener("resize", queue);
          rail.classList.remove("is-carousel");
        });
      }
      // Mouse drag to scroll.
      let down = false, startX = 0, startLeft = 0, moved = false;
      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        const t = e.target as HTMLElement;
        if (t.closest("input, textarea, select, button, a, summary")) return;
        down = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft;
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 4) { moved = true; rail.style.scrollSnapType = "none"; rail.style.cursor = "grabbing"; }
        if (moved) rail.scrollLeft = startLeft - dx;
      };
      const onUp = () => {
        if (!down) return;
        down = false;
        rail.style.scrollSnapType = ""; rail.style.cursor = "";
      };
      rail.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      cleanups.push(() => {
        rail.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      });
    }
    return () => cleanups.forEach((c) => c());
  }, [enabled, routeKey]);
}
