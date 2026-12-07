/**
 * Three.js liquid river background. Owns the WebGL renderer, the animation loop,
 * the scroll spring, and the luminous particles. Shaders come from "@/three/shaders"
 * and the spring from "@/motion/scrollSpring". Mounted by src/components/RiverBackground.tsx.
 *
 * Guardrails from the skill: pixel ratio capped at 2, loop paused while the tab is
 * hidden, and reduced motion turns off the spring, the wave bounce, and pointer ripples.
 *
 * Pointer interaction: the canvas sits behind the page, so mouse and touch are read
 * from window listeners and raycast onto the river plane to place ripples.
 */
import * as THREE from "three";
import { RIPPLE_COUNT, riverFragment, riverVertex } from "@/three/shaders";
import { createSpring, stepSpring, type SpringState } from "@/motion/scrollSpring";

export interface RiverOptions {
  reduced: boolean;
  /** Called every frame with the spring lag (px) and velocity, for the floating UI. */
  onFrame?: (lag: number, vel: number) => void;
}

const PARTICLE_COUNT = 420;
const PLANE_W = 40;
const PLANE_H = 30;
const LOCAL_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

export class RiverScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private material: THREE.ShaderMaterial;
  private geometry: THREE.PlaneGeometry;
  private mesh: THREE.Mesh;
  private particles: THREE.Points;
  private particleGeo: THREE.BufferGeometry;
  private particlePos: Float32Array;
  private spring: SpringState = createSpring(window.scrollY);
  private raf = 0;
  private last = 0;
  private running = false;
  private readonly onVisibility = () => (document.hidden ? this.stop() : this.start());
  private readonly onResize = () => this.resize();
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly localRay = new THREE.Ray();
  private readonly invWorld = new THREE.Matrix4();
  private readonly hitPoint = new THREE.Vector3();
  private readonly hitUv = new THREE.Vector2();
  private ripples: THREE.Vector4[] = Array.from({ length: RIPPLE_COUNT }, () => new THREE.Vector4(0, 0, -100, 0));
  private rippleIndex = 0;
  private lastRippleUv: THREE.Vector2 | null = null;
  private hover = 0;
  private lastMove = -100;
  private readonly onPointerMove = (e: PointerEvent) => this.handlePointer(e.clientX, e.clientY, false);
  private readonly onPointerDown = (e: PointerEvent) => this.handlePointer(e.clientX, e.clientY, true);
  private readonly onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) this.handlePointer(t.clientX, t.clientY, true);
  };
  private readonly onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) this.handlePointer(t.clientX, t.clientY, false);
  };

  private readonly opts: RiverOptions;

  constructor(canvas: HTMLCanvasElement, opts: RiverOptions) {
    this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    // Phones: cap at 1.5x to keep the frame rate up; desktops at 2x.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1.5 : 2));
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    this.camera.position.set(0, 2.4, 7);
    this.camera.lookAt(0, -0.6, 0);

    this.geometry = new THREE.PlaneGeometry(PLANE_W, PLANE_H, 180, 140);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBounce: { value: 0 },
        uAmp: { value: opts.reduced ? 0 : 1 },
        uRipples: { value: this.ripples },
        uPointer: { value: new THREE.Vector3(0.5, 0.5, 0) },
        uOrange: { value: new THREE.Color("#FAA41A") },
        uGray: { value: new THREE.Color("#A6A8AB") },
        uBase: { value: new THREE.Color("#0a0a0a") },
        uLight: { value: 0 },
      },
      vertexShader: riverVertex,
      fragmentShader: riverFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2 + 0.12; // lie the river across the lower view
    this.mesh.position.y = -1.2;
    this.scene.add(this.mesh);
    this.mesh.updateMatrixWorld();
    this.camera.updateMatrixWorld();

    this.particlePos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.particlePos[i * 3] = (Math.random() - 0.5) * 24;
      this.particlePos[i * 3 + 1] = Math.random() * 6 - 0.5;
      this.particlePos[i * 3 + 2] = (Math.random() - 0.7) * 14;
    }
    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute("position", new THREE.BufferAttribute(this.particlePos, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: new THREE.Color("#FAA41A"),
      size: 0.06,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    this.particles = new THREE.Points(this.particleGeo, pointsMat);
    this.scene.add(this.particles);

    this.resize();
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", this.onVisibility);
    if (!opts.reduced) {
      const passive = { passive: true } as const;
      window.addEventListener("pointermove", this.onPointerMove, passive);
      window.addEventListener("pointerdown", this.onPointerDown, passive);
      window.addEventListener("touchstart", this.onTouchStart, passive);
      window.addEventListener("touchmove", this.onTouchMove, passive);
    }
  }

  start(): void {
    if (this.running || document.hidden) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose(): void {
    this.stop();
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("touchstart", this.onTouchStart);
    window.removeEventListener("touchmove", this.onTouchMove);
    this.geometry.dispose();
    this.material.dispose();
    this.particleGeo.dispose();
    (this.particles.material as THREE.Material).dispose();
    this.renderer.dispose();
  }

  private resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;

    const target = window.scrollY;
    if (!this.opts.reduced) stepSpring(this.spring, target, dt);
    const lag = this.opts.reduced ? 0 : this.spring.pos - target;
    const vel = this.opts.reduced ? 0 : this.spring.vel;

    const u = this.material.uniforms;
    u.uTime.value += dt;
    u.uBounce.value = this.opts.reduced ? 0 : Math.max(-1, Math.min(1, vel / 2500));

    if (!this.opts.reduced) this.drift(dt);

    // Cursor swell eases in while the pointer moves and fades out about 1 s after it stops.
    const moving = u.uTime.value - this.lastMove < 1;
    this.hover += ((moving ? 1 : 0) - this.hover) * Math.min(1, dt * (moving ? 6 : 2));
    (u.uPointer.value as THREE.Vector3).z = this.hover;

    this.renderer.render(this.scene, this.camera);
    this.opts.onFrame?.(lag, vel);
  };

  /** Recolours the liquid for the page theme: dark base at night, warm cream by day. */
  setTheme(theme: "dark" | "light"): void {
    const u = this.material.uniforms;
    const light = theme === "light";
    (u.uBase.value as THREE.Color).set(light ? "#f3e6d2" : "#0a0a0a");
    (u.uGray.value as THREE.Color).set(light ? "#c9b9a6" : "#A6A8AB");
    u.uLight.value = light ? 1 : 0;
    (this.particles.material as THREE.PointsMaterial).color.set(light ? "#e08a00" : "#FAA41A");
  }

  /** Maps a screen point onto the river and drops a ripple there. */
  private handlePointer(x: number, y: number, tap: boolean): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.ndc.set((x / w) * 2 - 1, -(y / h) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    // Intersect the flat plane in the mesh's local space (cheaper than testing every triangle).
    const ray = this.localRay.copy(this.raycaster.ray).applyMatrix4(this.invWorld.copy(this.mesh.matrixWorld).invert());
    if (!ray.intersectPlane(LOCAL_PLANE, this.hitPoint)) return;
    const uv = this.hitUv.set(this.hitPoint.x / PLANE_W + 0.5, this.hitPoint.y / PLANE_H + 0.5);
    if (uv.x < 0 || uv.x > 1 || uv.y < 0 || uv.y > 1) return;
    const time = this.material.uniforms.uTime.value as number;
    (this.material.uniforms.uPointer.value as THREE.Vector3).set(uv.x, uv.y, this.hover);
    this.lastMove = time;
    if (!tap && this.lastRippleUv && this.lastRippleUv.distanceTo(uv) < 0.02) return;
    this.ripples[this.rippleIndex].set(uv.x, uv.y, time, tap ? 0.9 : 0.35);
    this.rippleIndex = (this.rippleIndex + 1) % RIPPLE_COUNT;
    this.lastRippleUv = uv.clone();
  }

  /** Floats the particles upward and sways them sideways; wraps them back to the bottom. */
  private drift(dt: number): void {
    const pos = this.particlePos;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const base = i * 3;
      pos[base + 1] += dt * (0.08 + (i % 7) * 0.01);
      pos[base] += Math.sin(pos[base + 1] * 1.3 + i) * dt * 0.05;
      if (pos[base + 1] > 6) pos[base + 1] = -0.5;
    }
    this.particleGeo.attributes.position.needsUpdate = true;
  }
}
