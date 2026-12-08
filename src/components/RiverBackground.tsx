/**
 * Full-viewport fixed canvas that hosts the Three.js water. Creates and disposes a
 * RiverScene from "@/three/riverScene". The theme prop recolours the water without
 * rebuilding the scene. Nothing is written to the page per frame, so the background
 * never forces style recalculation of the content while scrolling.
 * Three.js (most of the JavaScript) is loaded on demand in its own chunk, so the page
 * itself shows and becomes usable before the water code has downloaded.
 */
import { useEffect, useRef } from "react";
import type { RiverScene } from "@/three/riverScene";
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
    let cancelled = false;
    let scene: RiverScene | null = null;
    import("@/three/riverScene").then(({ RiverScene }) => {
      if (cancelled) return;
      scene = new RiverScene(canvas, { reduced });
      scene.setTheme(themeRef.current);
      sceneRef.current = scene;
      scene.start();
      canvas.classList.add("is-ready");
    });
    return () => {
      cancelled = true;
      sceneRef.current = null;
      scene?.dispose();
    };
  }, [reduced]);

  useEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="river-canvas" aria-hidden="true" />;
}
