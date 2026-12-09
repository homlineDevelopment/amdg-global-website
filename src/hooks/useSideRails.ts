/**
 * Makes every sideways card row usable on a mouse as well as a finger: drag the row
 * to scroll it, and previous/next arrow buttons appear over rows that overflow.
 * Rows are the elements matching RAIL; touch scrolling is native (see styles.css).
 * Re-runs when the page changes (`routeKey`). Buttons are plain DOM nodes added next to the row.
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

      // Arrow buttons over rows that overflow (not the footer, not Media/Tech rails that have their own).
      if (rail.matches(".footer-grid, .work-rail") || !rail.parentElement) continue;
      const host = rail.parentElement;
      const mk = (dir: 1 | -1) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = `rail-arrow rail-arrow-${dir === 1 ? "next" : "prev"}`;
        b.textContent = dir === 1 ? "→" : "←";
        b.setAttribute("aria-label", dir === 1 ? "Scroll right" : "Scroll left");
        b.addEventListener("click", () => {
          const kids = rail.children as HTMLCollectionOf<HTMLElement>;
          const step = kids.length > 1 ? kids[1].offsetLeft - kids[0].offsetLeft : rail.clientWidth * 0.8;
          rail.scrollBy({ left: dir * step, behavior: "smooth" });
        });
        return b;
      };
      const prev = mk(-1), next = mk(1);
      host.classList.add("has-rail-arrows");
      rail.after(prev, next);
      const update = () => {
        const can = rail.scrollWidth > rail.clientWidth + 4;
        prev.hidden = !can || rail.scrollLeft < 8;
        next.hidden = !can || rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
      };
      update();
      rail.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      cleanups.push(() => {
        rail.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        prev.remove(); next.remove();
      });
    }
    return () => cleanups.forEach((c) => c());
  }, [enabled, routeKey]);
}
