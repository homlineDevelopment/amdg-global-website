/**
 * Dark/light theme. Starts from the saved choice (localStorage "amdg-theme"), else the
 * OS setting, and writes it to <html data-theme>. index.html sets the same attribute
 * before React loads so the page never flashes the wrong theme. Used by App.tsx,
 * which passes the theme to RiverBackground and the toggle to ThemeToggle.
 */
import { useEffect, useState } from "react";

export type Theme = "dark" | "light";
const KEY = "amdg-theme";

function initialTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage unavailable: fall through to the OS setting.
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f6f1e8" : "#0a0a0a");
  }, [theme]);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Not saved; the choice still applies for this visit.
    }
    setTheme(next);
  }

  return [theme, toggle];
}
