/**
 * Makes every sideways card row usable on a mouse as well as a finger: drag the row
 * to scroll it.
 * Rows are the elements matching RAIL; touch scrolling is native (see styles.css).
 * Re-runs when the page changes (`routeKey`).
 */
import { useEffect } from "react";

const RAIL = ".card-grid, .programme-grid, .service-grid, .rail-row, .values, .checklist, .steps:not(.steps-sm), .contact-cards, .footer-grid";

export function useSideRails(enabled: boolean, routeKey = ""): void {
  useEffect(() => {
    if (!enabled) return;
    const cleanups: Array<() => void> = [];
    const rails = Array.from(document.querySelectorAll<HTMLElement>(RAIL));

    for (const rail of rails) {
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
