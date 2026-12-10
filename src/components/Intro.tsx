/**
 * Opening screen shown on load: the logo draws itself in over the animated background,
 * then the site opens by itself (no button). A tap, click, Enter, Space or Escape opens
 * it sooner. While the entry veil is still covering the screen (`ready` false), the
 * drawing and the timer wait.
 *
 * Transition: the logo lifts away, a drop falls from under it with a splash ring, and
 * the site rises in. Logo path from "@/data/site". Mounted by src/App.tsx.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Logo3D from "@/components/Logo3D";
import { company } from "@/data/site";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { waterBus } from "@/three/waterBus";

/** Timings (ms); keep in step with the .intro.is-leaving animations in styles.css. */
const FALL_START = 380;
const FALL_MS = 520;
/** How long the logo takes to draw in before the site opens (matches the CSS draw animation). */
const LOGO_DRAWN_MS = 3600;
const ENTER_MS = 1350;
/** The overlay (splash rings) stays a little longer, over the arriving site. */
const DONE_MS = 2300;

export default function Intro({ ready = true, onEnter, onDone }: { ready?: boolean; onEnter: () => void; onDone: () => void }) {
  const [drop, setDrop] = useState<{ x: number; y: number; fall: number } | null>(null);
  const reduced = usePrefersReducedMotion();
  const logoRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const prevOverflow = useRef("");

  useEffect(() => {
    // No page scrolling behind the intro.
    prevOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const pending = timers.current;
    return () => {
      document.body.style.overflow = prevOverflow.current;
      pending.forEach(clearTimeout);
    };
  }, []);

  // No button: once the logo has been drawn in, the site opens by itself. A tap or key opens it sooner.
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(start, reduced ? 600 : LOGO_DRAWN_MS);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") start(); };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function reveal() {
    document.body.style.overflow = prevOverflow.current;
    onEnter();
  }

  function start() {
    if (drop) return;

    if (reduced) { reveal(); onDone(); return; }
    const r = logoRef.current!.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.bottom;
    // Land in the water about three quarters of the way down the screen.
    const impact = Math.max(y + 80, window.innerHeight * 0.76);
    setDrop({ x, y, fall: impact - y });
    waterBus.emit({ type: "calm", amount: 0.06, seconds: 3.2 });
    timers.current.push(
      window.setTimeout(() => {
        waterBus.emit({ type: "drop", x, y: impact, strength: 0.75, radius: 0.045 });
        window.setTimeout(() => waterBus.emit({ type: "drop", x, y: impact, strength: -0.25, radius: 0.02 }), 140);
      }, FALL_START + FALL_MS),
      window.setTimeout(reveal, ENTER_MS),
      window.setTimeout(onDone, DONE_MS),
    );
  }

  const style = drop ? ({ "--dx": `${drop.x}px`, "--dy": `${drop.y}px`, "--fall": `${drop.fall}px` } as CSSProperties) : undefined;

  return (
    <div className={`intro ${drop ? "is-leaving" : ""} ${ready ? "" : "is-waiting"}`} role="dialog" aria-label={`Welcome to ${company.name}`} style={style} onClick={start}>
      <div className="intro-stage">
        <div ref={logoRef} className="intro-logo-stage">
          <Logo3D className="intro-logo" imgClassName="intro-logo-img" alt={company.name} />
          <span className="intro-sheen" aria-hidden="true" style={{ WebkitMaskImage: `url(${company.logo})`, maskImage: `url(${company.logo})` } as CSSProperties} />
        </div>
      </div>
      {drop && (
        <>
          <span className="intro-drop" aria-hidden="true" />
          <span className="intro-splash" aria-hidden="true" />
          <span className="intro-splash late" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
