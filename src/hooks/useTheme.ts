/**
 * The site has a single light theme (dark mode was removed). Kept as a hook so the
 * components that read the theme (EntryVeil, Intro) need no change; it always
 * returns "light" and writes it to <html data-theme>.
 */
import { useEffect } from "react";

export type Theme = "dark" | "light";

export function useTheme(): Theme {
  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    try {
      localStorage.removeItem("amdg-theme");
    } catch {
      // Storage unavailable: nothing to clear.
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#efece3");
  }, []);
  return "light";
}
