/**
 * Sticky glass header: logo, section navigation, and the dark/light toggle.
 * - Scrollspy (IntersectionObserver on a line at 35% of the screen, so nothing is
 *   measured per scroll frame): the nav link for the section on screen is marked
 *   active, and a yellow bar slides under it (desktop) or beside it (mobile menu).
 * - Links starting with "#/" open separate pages (Services, Portfolio, About, ...); on
 *   those pages `page` marks the matching link active instead. Contact is styled as
 *   the header's Contact button (AMDG MEDIA website format).
 * - Desktop hover: a 3D glass lens (pill-shaped) slides over whichever link the mouse is
 *   over, squashing and stretching like liquid glass while it moves, and the link under
 *   it is magnified as if seen through the lens.
 * - Mobile (≤ 960px): links fold into a menu opened by the hamburger button.
 * Nav items and the logo path come from "@/data/site".
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Logo3D from "@/components/Logo3D";
import ThemeToggle from "@/components/ThemeToggle";
import { company, nav } from "@/data/site";
import type { Theme } from "@/hooks/useTheme";

/** Section ids the scrollspy tracks (nav links that point at a home-page section). */
const SPY = nav.map((n) => n.href.slice(1)).filter((id) => id !== "founder" && !id.startsWith("/"));

export default function Header({ theme, onToggleTheme, page = "home" }: { theme: Theme; onToggleTheme: () => void; page?: string }) {
  const [spy, setSpy] = useState<string | null>(null);
  const active = page === "home" ? spy : `/${page}`;
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null);
  // Last hovered link (kept after leaving, so the pill fades out in place) and visibility.
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const [pillOn, setPillOn] = useState(false);
  // Moving between links: which way (for the stretch) while the slide runs.
  const [moving, setMoving] = useState<"" | "left" | "right">("");
  const moveTimer = useRef(0);
  useEffect(() => () => clearTimeout(moveTimer.current), []);
  const navRef = useRef<HTMLElement>(null);

  // Scrollspy: whichever tracked section crosses the line at 35% of the screen.
  useEffect(() => {
    if (page !== "home") return;
    const crossing = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) crossing.add(e.target.id);
          else crossing.delete(e.target.id);
        }
        setSpy(SPY.find((id) => crossing.has(id)) ?? null);
      },
      { rootMargin: "-35% 0px -64% 0px" },
    );
    SPY.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [page]);

  // Position the sliding bar under the active link.
  useLayoutEffect(() => {
    function place() {
      const link = active ? navRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`) : null;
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

  const navStyle = {
    ...(bar ? { "--bar-x": `${bar.x}px`, "--bar-w": `${bar.w}px` } : {}),
    ...(pill ? { "--pill-x": `${pill.x}px`, "--pill-w": `${pill.w}px` } : {}),
  } as CSSProperties;
  function hover(e: ReactPointerEvent<HTMLAnchorElement>) {
    if (e.pointerType !== "mouse") return;
    const a = e.currentTarget;
    if (pill && pillOn && pill.x !== a.offsetLeft) {
      setMoving(a.offsetLeft > pill.x ? "right" : "left");
      clearTimeout(moveTimer.current);
      moveTimer.current = window.setTimeout(() => setMoving(""), 260);
    }
    setPill({ x: a.offsetLeft, w: a.offsetWidth });
    setPillOn(true);
  }

  return (
    <header className={`site-header glass ${open ? "menu-open" : ""}`}>
      <a href={page === "home" ? "#top" : "#/"} className="brand" aria-label={`${company.name} home`} onClick={() => setOpen(false)}>
        <Logo3D imgClassName="logo" motion="bob" />
      </a>
      <nav id="main-nav" aria-label="Main" className="nav" ref={navRef} style={navStyle} onPointerLeave={() => setPillOn(false)}>
        <span className={`nav-pill ${pillOn ? "is-on" : ""} ${moving ? `is-moving to-${moving}` : ""}`} aria-hidden="true" />
        {nav.map((n) => {
          const isActive = n.href === `#${active}`;
          return (
            <a key={n.href} href={n.href} className={`${isActive ? "is-active" : ""} ${n.href === "#/contact" ? "nav-cta" : ""}`.trim() || undefined} aria-current={isActive ? "location" : undefined} onPointerEnter={hover} onClick={() => setOpen(false)}>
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
