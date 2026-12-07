/**
 * Full-viewport fixed canvas that hosts the Three.js liquid river. Creates and
 * disposes a RiverScene from "@/three/riverScene". Publishes the scroll-spring lag
 * as the CSS variable --lag so floating cards can overshoot and settle with it.
 * The theme prop recolours the liquid without rebuilding the scene.
 */
import { useEffect, useRef } from "react";
import { RiverScene } from "@/three/riverScene";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { Theme } from "@/hooks/useTheme";

export default function RiverBackground({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<RiverScene | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let lastLag = Number.NaN;
    const root = document.documentElement;
    const scene = new RiverScene(canvas, {
      reduced,
      onFrame: (lag) => {
        // Only write the variable when it changes visibly, to limit style recalcs.
        if (Math.abs(lag - lastLag) > 0.05) {
          root.style.setProperty("--lag", lag.toFixed(2));
          lastLag = lag;
        }
      },
    });
    scene.setTheme(themeRef.current);
    sceneRef.current = scene;
    scene.start();
    return () => {
      sceneRef.current = null;
      scene.dispose();
      root.style.removeProperty("--lag");
    };
  }, [reduced]);

  useEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="river-canvas" aria-hidden="true" />;
}
