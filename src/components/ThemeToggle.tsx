/**
 * Dark/light mode switch: a pill with a sliding knob showing a sun or a moon.
 * State lives in App.tsx (useTheme). Used in the header and on the intro screen.
 */
import type { Theme } from "@/hooks/useTheme";

export default function ThemeToggle({ theme, onToggle, className = "" }: { theme: Theme; onToggle: () => void; className?: string }) {
  const light = theme === "light";
  return (
    <button
      type="button"
      className={`theme-toggle ${light ? "is-light" : ""} ${className}`}
      onClick={onToggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      aria-pressed={light}
      title={light ? "Dark mode" : "Light mode"}
    >
      <span className="theme-knob" aria-hidden="true">
        {light ? (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="4.2" fill="currentColor" />
            <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
            <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
          </svg>
        )}
      </span>
    </button>
  );
}
