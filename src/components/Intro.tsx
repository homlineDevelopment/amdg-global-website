/**
 * Get-started screen shown on load: only the liquid animation, the logo, and a
 * "Get Started" button, plus the dark/light toggle in the corner. Everything else
 * (nav included) stays hidden until the button is pressed; then this screen
 * zooms/fades away and App reveals the site.
 * Logo path from "@/data/site". Mounted by src/App.tsx.
 */
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { company } from "@/data/site";
import type { Theme } from "@/hooks/useTheme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** Length of the exit animation; keep in step with .intro.is-leaving in styles.css. */
const EXIT_MS = 900;

export default function Intro({ onEnter, theme, onToggleTheme }: { onEnter: () => void; theme: Theme; onToggleTheme: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const reduced = usePrefersReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    buttonRef.current?.focus();
    // No page scrolling behind the intro.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  function start() {
    if (leaving) return;
    if (reduced) { onEnter(); return; }
    setLeaving(true);
    window.setTimeout(onEnter, EXIT_MS);
  }

  return (
    <div className={`intro ${leaving ? "is-leaving" : ""}`} role="dialog" aria-label={`Welcome to ${company.name}`}>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} className="intro-theme" />
      <img src={company.logo} alt={company.name} className="intro-logo" />
      <button ref={buttonRef} type="button" className="btn btn-primary intro-btn" onClick={start}>
        Get Started
      </button>
    </div>
  );
}
