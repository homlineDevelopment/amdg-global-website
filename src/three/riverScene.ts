/**
 * Three.js water background. Owns the WebGL renderer, the animation loop, the scroll
 * spring, the interactive ripple simulation, and the floating embers. Shaders come
 * from "@/three/shaders" and the spring from "@/motion/scrollSpring".
 * Mounted by src/components/RiverBackground.tsx.
 *
 * Interaction: the canvas sits behind the page, so mouse and touch are read from
 * window listeners, projected onto the water plane, and stamped into a GPU
 * height-field simulation as drops (a wake while moving, a splash on tap). Light
 * random raindrops keep the surface alive when nobody is touching it.
 *
 * Spatial: the camera drifts with the cursor (or last touch, or a slow idle sway) so
 * the water and embers shift in depth. The intro uses waterBus to calm the lake and
 * drop water into it.
 *
 * Performance guardrails: pixel ratio capped (1.5 on phones), the sim is small
 * (256x192, 160x120 on phones) and steps at a fixed 60 Hz, the loop pauses while
 * the tab is hidden, and height-only resizes (mobile address bar showing/hiding
 * during scroll) do not rebuild the canvas. Reduced motion turns off the waves,
 * ripples, spring, and embers. If the GPU cannot render to float textures the
 * ripples are skipped and the swells still run.
 */
import * as THREE from "three";
import { PLANE_H, PLANE_W, simDrop, simStep, simVertex, waterFragment, waterVertex } from "@/three/shaders";
import { createSpring, stepSpring, type SpringState } from "@/motion/scrollSpring";
import { waterBus, type WaterEvent } from "@/three/waterBus";

export interface RiverOptions {
  reduced: boolean;
}

interface Drop { x: number; y: number; r: number; s: number }

const SIM_STEP = 1 / 60;
const MAX_DROPS_PER_FRAME = 6;
const LOCAL_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

const THEMES = {
  dark: { deep: "#1d1617", skyLow: "#f28500", skyHigh: "#2c2324", sun: "#ffd9a8", glow: "#f28500", embers: "#efece3", opacity: 0.95 },
  light: { deep: "#e9d8bf", skyLow: "#f8b45c", skyHigh: "#efece3", sun: "#ffffff", glow: "#f28500", embers: "#766754", opacity: 0.8 },
} as const;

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
  private particleCount: number;
  private spring: SpringState = createSpring(window.scrollY);
  private raf = 0;
  private last = 0;
  private running = false;
  private time = 0;
  private size = { w: 0, h: 0 };
  private readonly canvas: HTMLCanvasElement;
  // Swell strength (1 = normal); eases toward calmTarget, which returns to 1 after calmUntil.
  private swell = 1;
  private calmTarget = 1;
  private calmUntil = 0;
  // Camera parallax: target and eased pointer position, -1..1.
  private look = { tx: 0, ty: 0, x: 0, y: 0, lastInput: -10 };
  private readonly offBus: () => void;

  // Ripple simulation (null when the GPU cannot render to float textures).
  private sim: {
    targets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    quad: THREE.Mesh;
    step: THREE.ShaderMaterial;
    drop: THREE.ShaderMaterial;
    acc: number;
  } | null = null;
  private drops: Drop[] = [];
  private lastDropUv: THREE.Vector2 | null = null;
  private nextRain = 1;

  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly localRay = new THREE.Ray();
  private readonly invWorld = new THREE.Matrix4();
  private readonly hitPoint = new THREE.Vector3();
  private readonly hitUv = new THREE.Vector2();

  private readonly opts: RiverOptions;

  // Adaptive quality: the render resolution drops while frames run slow and creeps back
  // up when they are fast again. If it is already at the floor and still slow, the page
  // gets html.low-power (styles.css turns off the frosted-glass blur, the other big cost).
  private ratio = 1;
  private maxRatio = 1;
  private perf = { acc: 0, frames: 0, good: 0, slowAtFloor: 0, warm: 0 };
  private readonly onVisibility = () => (document.hidden ? this.stop() : this.start());
  private readonly onResize = () => this.resize();
  private readonly onPointerMove = (e: PointerEvent) => {
    this.aim(e.clientX, e.clientY);
    this.pointer(e.clientX, e.clientY, false);
  };
  private readonly onPointerDown = (e: PointerEvent) => this.pointer(e.clientX, e.clientY, true);
  private readonly onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) this.pointer(t.clientX, t.clientY, true);
  };
  private readonly onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) {
      this.aim(t.clientX, t.clientY);
      this.pointer(t.clientX, t.clientY, false);
    }
  };

  constructor(canvas: HTMLCanvasElement, opts: RiverOptions) {
    this.opts = opts;
    this.canvas = canvas;
    const phone = window.innerWidth < 760;
    // No MSAA: the water is soft-edged, and antialiasing a full-screen canvas is costly.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    this.maxRatio = Math.min(window.devicePixelRatio, phone ? 1 : 1.5);
    this.ratio = this.maxRatio;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    this.camera.position.set(0, 2.4, 7);
    this.camera.lookAt(0, -0.6, 0);
    this.camera.updateMatrixWorld();

    this.sim = opts.reduced ? null : this.createSim(phone ? 160 : 256, phone ? 120 : 192);

    this.geometry = new THREE.PlaneGeometry(PLANE_W, PLANE_H, phone ? 110 : 170, phone ? 82 : 128);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBounce: { value: 0 },
        uAmp: { value: opts.reduced ? 0 : 1 },
        uSim: { value: this.sim ? this.sim.targets[0].texture : this.blankTexture() },
        uSimAmp: { value: this.sim ? 2.2 : 0 },
        uSimTexel: { value: this.sim ? new THREE.Vector2(1 / this.sim.targets[0].width, 1 / this.sim.targets[0].height) : new THREE.Vector2(1, 1) },
        uModelRot: { value: new THREE.Matrix3() },
        uSunDir: { value: new THREE.Vector3(0, 0.16, -1).normalize() },
        uDeep: { value: new THREE.Color() },
        uSkyLow: { value: new THREE.Color() },
        uSkyHigh: { value: new THREE.Color() },
        uSun: { value: new THREE.Color() },
        uGlow: { value: new THREE.Color() },
        uOpacity: { value: 0.9 },
      },
      vertexShader: waterVertex,
      fragmentShader: waterFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2 + 0.12; // lie the water across the lower view
    this.mesh.position.y = -1.2;
    this.mesh.updateMatrixWorld();
    (this.material.uniforms.uModelRot.value as THREE.Matrix3).setFromMatrix4(this.mesh.matrixWorld);
    this.scene.add(this.mesh);

    // Floating embers above the water.
    this.particleCount = phone ? 220 : 380;
    this.particlePos = new Float32Array(this.particleCount * 3);
    for (let i = 0; i < this.particleCount; i++) {
      this.particlePos[i * 3] = (Math.random() - 0.5) * 24;
      this.particlePos[i * 3 + 1] = Math.random() * 6 - 0.5;
      this.particlePos[i * 3 + 2] = (Math.random() - 0.7) * 14;
    }
    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute("position", new THREE.BufferAttribute(this.particlePos, 3));
    this.particles = new THREE.Points(this.particleGeo, new THREE.PointsMaterial({ size: 0.06, transparent: true, opacity: 0.75, depthWrite: false }));
    this.scene.add(this.particles);
    // Rising particles are switched off (design choice); the water itself still moves.
    this.particles.visible = false;

    this.setTheme("dark");
    this.resize(true);
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.offBus = waterBus.on(this.onBus);
    if (!opts.reduced) window.addEventListener("pointermove", this.onAim, { passive: true });
    if (this.sim) {
      const passive = { passive: true } as const;
      window.addEventListener("pointermove", this.onPointerMove, passive);
      window.addEventListener("pointerdown", this.onPointerDown, passive);
      window.addEventListener("touchstart", this.onTouchStart, passive);
      window.addEventListener("touchmove", this.onTouchMove, passive);
    }
  }

  private readonly onAim = (e: PointerEvent) => {
    if (!this.sim) this.aim(e.clientX, e.clientY);
  };

  private readonly onBus = (e: WaterEvent) => {
    if (e.type === "calm") {
      this.calmTarget = e.amount;
      this.calmUntil = this.time + e.seconds;
    } else if (this.sim) {
      const uv = this.screenToUv(e.x, e.y);
      if (uv) this.queueDrop(uv.x, uv.y, e.radius, -e.strength);
    }
  };

  /** Points the camera parallax at a screen position. */
  private aim(x: number, y: number): void {
    this.look.tx = (x / window.innerWidth) * 2 - 1;
    this.look.ty = (y / window.innerHeight) * 2 - 1;
    this.look.lastInput = this.time;
  }

  /** Recolours the water for the page theme: sunset sea at night, warm cream by day. */
  setTheme(theme: "dark" | "light"): void {
    const t = THEMES[theme];
    const u = this.material.uniforms;
    (u.uDeep.value as THREE.Color).set(t.deep);
    (u.uSkyLow.value as THREE.Color).set(t.skyLow);
    (u.uSkyHigh.value as THREE.Color).set(t.skyHigh);
    (u.uSun.value as THREE.Color).set(t.sun);
    (u.uGlow.value as THREE.Color).set(t.glow);
    u.uOpacity.value = t.opacity;
    (this.particles.material as THREE.PointsMaterial).color.set(t.embers);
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
    this.offBus();
    window.removeEventListener("pointermove", this.onAim);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("touchstart", this.onTouchStart);
    window.removeEventListener("touchmove", this.onTouchMove);
    this.geometry.dispose();
    this.material.dispose();
    this.particleGeo.dispose();
    (this.particles.material as THREE.Material).dispose();
    if (this.sim) {
      this.sim.targets.forEach((t) => t.dispose());
      this.sim.step.dispose();
      this.sim.drop.dispose();
      this.sim.quad.geometry.dispose();
    }
    this.renderer.dispose();
  }

  private createSim(w: number, h: number): RiverScene["sim"] {
    const ext = this.renderer.extensions;
    if (!ext.has("EXT_color_buffer_float") && !ext.has("EXT_color_buffer_half_float")) return null;
    const opts = {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    };
    const targets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] = [new THREE.WebGLRenderTarget(w, h, opts), new THREE.WebGLRenderTarget(w, h, opts)];
    const step = new THREE.ShaderMaterial({
      uniforms: { uState: { value: null }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) } },
      vertexShader: simVertex,
      fragmentShader: simStep,
    });
    const drop = new THREE.ShaderMaterial({
      uniforms: { uState: { value: null }, uDrop: { value: new THREE.Vector4() }, uAspect: { value: new THREE.Vector2(1, PLANE_H / PLANE_W) } },
      vertexShader: simVertex,
      fragmentShader: simDrop,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), step);
    quad.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(quad);
    return { targets, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad, step, drop, acc: 0 };
  }

  /** 1x1 flat placeholder so the shader always has a texture when the sim is off. */
  private blankTexture(): THREE.DataTexture {
    const t = new THREE.DataTexture(new Float32Array([0, 0, 0, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  }

  /** Runs one material over the sim state, ping-ponging the two targets. */
  private simPass(material: THREE.ShaderMaterial): void {
    const s = this.sim!;
    material.uniforms.uState.value = s.targets[0].texture;
    s.quad.material = material;
    this.renderer.setRenderTarget(s.targets[1]);
    this.renderer.render(s.scene, s.camera);
    s.targets.reverse();
  }

  private resize(force = false): void {
    // The canvas is sized in CSS to the large viewport (100lvh), so the mobile address
    // bar showing/hiding during scroll does not change it and nothing is rebuilt.
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (!force && w === this.size.w && h === this.size.h) return;
    this.size = { w, h };
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
  }

  /** Screen point to water-plane uv (null when the point is above the horizon or off the plane). */
  private screenToUv(x: number, y: number): THREE.Vector2 | null {
    this.ndc.set((x / this.size.w) * 2 - 1, -(y / this.size.h) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const ray = this.localRay.copy(this.raycaster.ray).applyMatrix4(this.invWorld.copy(this.mesh.matrixWorld).invert());
    if (!ray.intersectPlane(LOCAL_PLANE, this.hitPoint)) return null;
    const uv = this.hitUv.set(this.hitPoint.x / PLANE_W + 0.5, this.hitPoint.y / PLANE_H + 0.5);
    return uv.x < 0 || uv.x > 1 || uv.y < 0 || uv.y > 1 ? null : uv;
  }

  /** Mouse/touch: a wake of small drops while moving, a splash on press. */
  private pointer(x: number, y: number, tap: boolean): void {
    const uv = this.screenToUv(x, y);
    if (!uv) return;
    if (tap) {
      this.queueDrop(uv.x, uv.y, 0.032, -0.22);
      this.lastDropUv = uv.clone();
      return;
    }
    if (this.lastDropUv && this.lastDropUv.distanceTo(uv) < 0.006) return;
    // Faster strokes push a little more water.
    const dist = this.lastDropUv ? Math.min(this.lastDropUv.distanceTo(uv), 0.05) : 0.01;
    this.queueDrop(uv.x, uv.y, 0.02, -(0.035 + dist * 1.6));
    this.lastDropUv = uv.clone();
  }

  private queueDrop(x: number, y: number, r: number, s: number): void {
    if (this.drops.length > 24) this.drops.shift();
    this.drops.push({ x, y, r, s });
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    this.adapt((now - this.last) / 1000);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.time += dt;

    const target = window.scrollY;
    if (!this.opts.reduced) stepSpring(this.spring, target, dt);
    const vel = this.opts.reduced ? 0 : this.spring.vel;

    const u = this.material.uniforms;
    u.uTime.value = this.time;
    u.uBounce.value = this.opts.reduced ? 0 : Math.max(-1, Math.min(1, vel / 2500));

    if (!this.opts.reduced) {
      // Calm/restore the swell smoothly (the intro stills the lake before the drop).
      if (this.time > this.calmUntil) this.calmTarget = 1;
      const rate = this.calmTarget < this.swell ? 4 : 0.8;
      this.swell += (this.calmTarget - this.swell) * Math.min(1, dt * rate);
      u.uAmp.value = this.swell;
      this.moveCamera(dt);
    }

    if (this.sim) this.stepSim(dt);
    if (!this.opts.reduced) this.drift(dt);

    this.renderer.render(this.scene, this.camera);
  };

  /** Once a second: lower the resolution when slow (< ~45 fps), raise it after 4 s fast. */
  private adapt(frameSeconds: number): void {
    const p = this.perf;
    if (frameSeconds > 0.25) return; // tab switch or a one-off stall: not a speed signal
    p.acc += frameSeconds;
    p.frames++;
    if (p.acc < 1) return;
    const avg = p.acc / p.frames;
    p.acc = 0;
    p.frames = 0;
    if (p.warm < 2) {
      p.warm++; // ignore the first seconds (loading, shader compile)
      return;
    }
    const MIN_RATIO = 0.55;
    if (avg > 1 / 45) {
      p.good = 0;
      if (this.ratio > MIN_RATIO) {
        this.setRatio(Math.max(MIN_RATIO, this.ratio * 0.8));
      } else if (++p.slowAtFloor >= 2) {
        document.documentElement.classList.add("low-power");
      }
    } else if (avg < 1 / 56) {
      p.slowAtFloor = 0;
      if (++p.good >= 4 && this.ratio < this.maxRatio) {
        p.good = 0;
        this.setRatio(Math.min(this.maxRatio, this.ratio + 0.1));
      }
    }
  }

  private setRatio(r: number): void {
    this.ratio = r;
    this.renderer.setPixelRatio(r);
    this.resize(true);
  }

  private stepSim(dt: number): void {
    const s = this.sim!;
    // Occasional light raindrops somewhere on the visible water.
    this.nextRain -= dt;
    if (this.nextRain <= 0) {
      this.nextRain = 0.7 + Math.random() * 1.6;
      const uv = this.screenToUv(Math.random() * window.innerWidth, window.innerHeight * (0.35 + Math.random() * 0.6));
      if (uv) this.queueDrop(uv.x, uv.y, 0.012 + Math.random() * 0.01, -(0.04 + Math.random() * 0.05));
    }
    for (let i = 0; i < MAX_DROPS_PER_FRAME && this.drops.length; i++) {
      const d = this.drops.shift()!;
      (s.drop.uniforms.uDrop.value as THREE.Vector4).set(d.x, d.y, d.r, d.s);
      this.simPass(s.drop);
    }
    s.acc = Math.min(s.acc + dt, SIM_STEP * 3);
    while (s.acc >= SIM_STEP) {
      this.simPass(s.step);
      s.acc -= SIM_STEP;
    }
    this.renderer.setRenderTarget(null);
    this.material.uniforms.uSim.value = s.targets[0].texture;
  }

  /** Spatial parallax: ease the camera toward the pointer; sway slowly when idle. */
  private moveCamera(dt: number): void {
    const l = this.look;
    const idle = this.time - l.lastInput > 4;
    const tx = idle ? Math.sin(this.time * 0.25) * 0.35 : l.tx;
    const ty = idle ? Math.sin(this.time * 0.19) * 0.2 : l.ty;
    const k = Math.min(1, dt * 2.5);
    l.x += (tx - l.x) * k;
    l.y += (ty - l.y) * k;
    this.camera.position.set(l.x * 0.9, 2.4 - l.y * 0.35, 7);
    this.camera.lookAt(l.x * 0.25, -0.6, 0);
    this.camera.updateMatrixWorld();
  }

  /** Floats the embers upward and sways them sideways; wraps them back to the bottom. */
  private drift(dt: number): void {
    const pos = this.particlePos;
    for (let i = 0; i < this.particleCount; i++) {
      const base = i * 3;
      pos[base + 1] += dt * (0.08 + (i % 7) * 0.01);
      pos[base] += Math.sin(pos[base + 1] * 1.3 + i) * dt * 0.05;
      if (pos[base + 1] > 6) pos[base + 1] = -0.5;
    }
    this.particleGeo.attributes.position.needsUpdate = true;
  }
}
