/**
 * Get-started screen shown on load: only the water, the floating logo, and a
 * "Get Started →" button, plus the dark/light toggle in the corner. Everything else
 * (nav included) stays hidden until the button is pressed. While the entry veil is
 * still covering the screen (`ready` false), its entrance animations wait.
 *
 * Transition ("drop into a still lake"): the logo and button lift away, the lake goes
 * still (waterBus "calm"), a water drop falls from the button and hits the surface,
 * real ripples spread through the water simulation (waterBus "drop") with a splash
 * ring, and the site rises in as the swell slowly returns.
 * On phones the Get Started button drifts with the gyro (flat 2D slide, so the label
 * stays crisp); the logo turns with it via useLogoTilt.
 * Logo path from "@/data/site". Mounted by src/App.tsx.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Logo3D from "@/components/Logo3D";
import ThemeToggle from "@/components/ThemeToggle";
import { company } from "@/data/site";
import type { Theme } from "@/hooks/useTheme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { waterBus } from "@/three/waterBus";
import { gyro, gyroActive, requestGyro } from "@/motion/gyro";

/** Timings (ms); keep in step with the .intro.is-leaving animations in styles.css. */
const FALL_START = 380;
const FALL_MS = 520;
const ENTER_MS = 1350;
/** The overlay (splash rings) stays a little longer, over the arriving site. */
const DONE_MS = 2300;

export default function Intro({ ready = true, onEnter, onDone, theme, onToggleTheme }: { ready?: boolean; onEnter: () => void; onDone: () => void; theme: Theme; onToggleTheme: () => void }) {
  const [drop, setDrop] = useState<{ x: number; y: number; fall: number } | null>(null);
  const reduced = usePrefersReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const gyroRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const prevOverflow = useRef("");

  useEffect(() => {
    buttonRef.current?.focus();
    // No page scrolling behind the intro.
    prevOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const pending = timers.current;
    return () => {
      document.body.style.overflow = prevOverflow.current;
      pending.forEach(clearTimeout);
    };
  }, []);

  // Gyro drift of the button: eased toward the phone's tilt, written on the wrapper only.
  useEffect(() => {
    if (reduced) return;
    const cur = { x: 0, y: 0 };
    let raf = 0;
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const el = gyroRef.current;
      if (!el) return;
      const on = gyroActive(now);
      const tx = on ? gyro.x : 0;
      const ty = on ? gyro.y : 0;
      if (Math.abs(tx - cur.x) < 0.001 && Math.abs(ty - cur.y) < 0.001) return;
      cur.x += (tx - cur.x) * 0.1;
      cur.y += (ty - cur.y) * 0.1;
      el.style.setProperty("--bx", cur.x.toFixed(3));
      el.style.setProperty("--by", cur.y.toFixed(3));
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  function reveal() {
    document.body.style.overflow = prevOverflow.current;
    onEnter();
  }

  function start() {
    if (drop) return;
    requestGyro(); // iOS asks for motion access on this tap; logos then follow the phone's tilt

    if (reduced) { reveal(); onDone(); return; }
    const r = buttonRef.current!.getBoundingClientRect();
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
    <div className={`intro ${drop ? "is-leaving" : ""} ${ready ? "" : "is-waiting"}`} role="dialog" aria-label={`Welcome to ${company.name}`} style={style}>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} className="intro-theme" />
      <div className="intro-stage">
        <div className="intro-logo-stage">
          <span className="intro-ring" aria-hidden="true" />
          <span className="intro-ring r2" aria-hidden="true" />
          <span className="intro-ring r3" aria-hidden="true" />
          <Logo3D className="intro-logo" imgClassName="intro-logo-img" alt={company.name} />
          <span className="intro-sheen" aria-hidden="true" style={{ WebkitMaskImage: `url(${company.logo})`, maskImage: `url(${company.logo})` } as CSSProperties} />
        </div>
        <span ref={gyroRef} className="intro-btn-gyro">
        <button ref={buttonRef} type="button" className="btn btn-primary intro-btn" onClick={start}>
          <span>Get Started</span>
          <svg className="btn-arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        </span>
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
