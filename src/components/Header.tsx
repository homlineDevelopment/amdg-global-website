/**
 * Sticky glass header: logo, section navigation, and the dark/light toggle.
 * - Scrollspy: the nav link for the section on screen is marked active, and a yellow
 *   bar slides under it (desktop) or sits beside it (mobile menu).
 * - Mobile (≤ 900px): links fold into a menu opened by the hamburger button.
 * Nav items and the logo path come from "@/data/site".
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { company, nav } from "@/data/site";
import type { Theme } from "@/hooks/useTheme";

/** Section ids the scrollspy tracks (nav links that point at a page section). */
const SPY = nav.map((n) => n.href.slice(1)).filter((id) => id !== "founder");

export default function Header({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Scrollspy: the active section is the last one whose top has passed 35% of the screen.
  useEffect(() => {
    let raf = 0;
    function update() {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const id of SPY) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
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
    };
  }, []);

  // Position the sliding bar under the active link.
  useLayoutEffect(() => {
    function place() {
      const link = navRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
      setBar(link ? { x: link.offsetLeft, w: link.offsetWidth } : null);
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const barStyle = bar ? ({ "--bar-x": `${bar.x}px`, "--bar-w": `${bar.w}px` } as CSSProperties) : undefined;

  return (
    <header className={`site-header glass ${open ? "menu-open" : ""}`}>
      <a href="#top" className="brand" aria-label={`${company.name} home`} onClick={() => setOpen(false)}>
        <img src={company.logo} alt="AMDG Group logo" className="logo" />
      </a>
      <nav id="main-nav" aria-label="Main" className="nav" ref={navRef} style={barStyle}>
        {nav.map((n) => {
          const isActive = n.href === `#${active}`;
          return (
            <a key={n.href} href={n.href} className={isActive ? "is-active" : undefined} aria-current={isActive ? "location" : undefined} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          );
        })}
        <span className={`nav-bar ${bar ? "is-on" : ""}`} aria-hidden="true" />
      </nav>
      <div className="header-actions">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <button
          type="button"
          className="menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
