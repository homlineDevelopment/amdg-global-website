/**
 * Entry "fluid veil": a self-contained 2D incompressible Eulerian fluid solver that
 * covers the page on arrival and is swept open by choreographed currents.
 * Adapted from the reference supplied for the site (vortex / tidal / bloom presets,
 * Hodge projection, vorticity confinement, semi-Lagrangian advection, two-pass
 * smoothed render), recoloured for AMDG (dark or cream veil, orange/gold edges).
 *
 * Fields live in typed arrays outside React, so the ~60 fps steps never re-render.
 * Grid is ~5,600 cells, matched to the screen's aspect ratio.
 * Used by src/components/EntryVeil.tsx.
 */

export type VeilPreset = "vortex" | "tidal" | "bloom";
export type VeilTheme = "dark" | "light";
type RGB = [number, number, number];

interface Palette { veil: RGB; accentA: RGB; accentB: RGB }

const PALETTES: Record<VeilTheme, Palette> = {
  dark: { veil: [10, 10, 10], accentA: [250, 164, 26], accentB: [255, 214, 150] },
  light: { veil: [246, 241, 232], accentA: [224, 138, 0], accentB: [255, 196, 110] },
};

const MOTION: Record<VeilPreset, { damping: number; vorticity: number }> = {
  vortex: { damping: 0.989, vorticity: 1.55 },
  tidal: { damping: 0.991, vorticity: 1.25 },
  bloom: { damping: 0.987, vorticity: 1.7 },
};

export const VEIL_PRESETS: VeilPreset[] = ["vortex", "tidal", "bloom"];

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

export class FluidVeil {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private simCanvas = document.createElement("canvas");
  private simCtx: CanvasRenderingContext2D;
  private midCanvas = document.createElement("canvas");
  private midCtx: CanvasRenderingContext2D;
  private img: ImageData | null = null;

  private nx = 96;
  private ny = 54;
  private stride = 98;
  private u = new Float32Array(0);
  private v = new Float32Array(0);
  private uPrev = new Float32Array(0);
  private vPrev = new Float32Array(0);
  private p = new Float32Array(0);
  private div = new Float32Array(0);
  private curl = new Float32Array(0);
  private cover = new Float32Array(0);
  private coverPrev = new Float32Array(0);
  private pigment = new Float32Array(0);
  private pigmentPrev = new Float32Array(0);

  private preset: VeilPreset;
  private palette: Palette;
  private elapsed = 0;
  private cleared = 0;
  private rushing = false;
  settled = false;

  constructor(canvas: HTMLCanvasElement, preset: VeilPreset, theme: VeilTheme) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    const simCtx = this.simCanvas.getContext("2d");
    const midCtx = this.midCanvas.getContext("2d");
    if (!ctx || !simCtx || !midCtx) throw new Error("2D canvas unavailable");
    this.ctx = ctx;
    this.simCtx = simCtx;
    this.midCtx = midCtx;
    this.preset = preset;
    this.palette = PALETTES[theme];
    this.resize(true);
    this.fill(1);
  }

  /** 0..1, how much of the screen is open. */
  get clearedFraction(): number {
    return this.cleared;
  }

  private ix(x: number, y: number): number {
    return x + y * this.stride;
  }

  /** Sizes the display buffer and an aspect-matched grid; keeps fields on small height changes. */
  resize(force = false): void {
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(320, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    const aspect = clamp(w / h, 0.45, 2.2);
    const nx = clamp(Math.round(Math.sqrt(5600 * aspect)), 56, 114);
    const ny = clamp(Math.round(nx / aspect), 48, 114);
    if (!force && nx === this.nx && ny === this.ny && this.u.length) return;

    this.nx = nx;
    this.ny = ny;
    this.stride = nx + 2;
    const total = (nx + 2) * (ny + 2);
    for (const k of ["u", "v", "uPrev", "vPrev", "p", "div", "curl", "cover", "coverPrev", "pigment", "pigmentPrev"] as const) {
      this[k] = new Float32Array(total);
    }
    this.simCanvas.width = nx;
    this.simCanvas.height = ny;
    this.midCanvas.width = nx * 2;
    this.midCanvas.height = ny * 2;
    this.img = this.simCtx.createImageData(nx, ny);
    if (!this.settled) this.fill(clamp(1 - this.cleared, 0.25, 1));
  }

  /** Curtain density everywhere (1 = covered, 0 = open). */
  private fill(value: number): void {
    for (let id = 0; id < this.cover.length; id++) {
      this.cover[id] = value;
      this.pigment[id] = value > 0.5 ? 0.14 : 0;
      this.u[id] = 0;
      this.v[id] = 0;
    }
  }

  /** Velocity + clearing + edge pigment at a point (normalised coordinates). */
  splat(nxp: number, nyp: number, radius: number, vx: number, vy: number, clear: number, pig: number): void {
    const cx = nxp * this.nx;
    const cy = nyp * this.ny;
    const r = Math.max(2.2, radius * Math.min(this.nx, this.ny));
    const r2 = r * r;
    const x0 = Math.max(1, Math.floor(cx - r * 1.4));
    const x1 = Math.min(this.nx, Math.ceil(cx + r * 1.4));
    const y0 = Math.max(1, Math.floor(cy - r * 1.4));
    const y1 = Math.min(this.ny, Math.ceil(cy + r * 1.4));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i - cx;
        const dy = j - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 * 2) continue;
        const f = Math.exp(-d2 / r2);
        const id = this.ix(i, j);
        this.u[id] += vx * f;
        this.v[id] += vy * f;
        this.cover[id] = clamp(this.cover[id] - clear * f, 0, 1);
        this.pigment[id] = clamp(this.pigment[id] + pig * f, 0, 1.35);
      }
    }
  }

  /** A swirling ring, so filaments curl instead of just spreading. */
  private swirl(nxp: number, nyp: number, radius: number, spin: number, push: number, clear: number, pig: number): void {
    const cx = nxp * this.nx;
    const cy = nyp * this.ny;
    const r = Math.max(3, radius * Math.min(this.nx, this.ny));
    const r2 = r * r;
    const x0 = Math.max(1, Math.floor(cx - r * 1.6));
    const x1 = Math.min(this.nx, Math.ceil(cx + r * 1.6));
    const y0 = Math.max(1, Math.floor(cy - r * 1.6));
    const y1 = Math.min(this.ny, Math.ceil(cy + r * 1.6));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i - cx;
        const dy = j - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2 * 2.4) continue;
        const dist = Math.sqrt(d2) + 0.001;
        const f = Math.exp(-d2 / r2);
        const id = this.ix(i, j);
        this.u[id] += ((-dy / dist) * spin + (dx / dist) * push) * f;
        this.v[id] += ((dx / dist) * spin + (dy / dist) * push) * f;
        this.cover[id] = clamp(this.cover[id] - clear * f, 0, 1);
        this.pigment[id] = clamp(this.pigment[id] + pig * f, 0, 1.35);
      }
    }
  }

  private boundary(mode: 0 | 1 | 2, f: Float32Array): void {
    const { nx, ny } = this;
    for (let i = 1; i <= nx; i++) {
      f[this.ix(i, 0)] = mode === 2 ? -f[this.ix(i, 1)] : f[this.ix(i, 1)];
      f[this.ix(i, ny + 1)] = mode === 2 ? -f[this.ix(i, ny)] : f[this.ix(i, ny)];
    }
    for (let j = 1; j <= ny; j++) {
      f[this.ix(0, j)] = mode === 1 ? -f[this.ix(1, j)] : f[this.ix(1, j)];
      f[this.ix(nx + 1, j)] = mode === 1 ? -f[this.ix(nx, j)] : f[this.ix(nx, j)];
    }
    f[this.ix(0, 0)] = 0.5 * (f[this.ix(1, 0)] + f[this.ix(0, 1)]);
    f[this.ix(0, ny + 1)] = 0.5 * (f[this.ix(1, ny + 1)] + f[this.ix(0, ny)]);
    f[this.ix(nx + 1, 0)] = 0.5 * (f[this.ix(nx, 0)] + f[this.ix(nx + 1, 1)]);
    f[this.ix(nx + 1, ny + 1)] = 0.5 * (f[this.ix(nx, ny + 1)] + f[this.ix(nx + 1, ny)]);
  }

  /** Pressure projection: makes the velocity field divergence-free. */
  private project(): void {
    const { nx, ny, u, v, p, div } = this;
    for (let j = 1; j <= ny; j++) {
      for (let i = 1; i <= nx; i++) {
        div[this.ix(i, j)] = -0.5 * (u[this.ix(i + 1, j)] - u[this.ix(i - 1, j)] + v[this.ix(i, j + 1)] - v[this.ix(i, j - 1)]);
        p[this.ix(i, j)] = 0;
      }
    }
    this.boundary(0, div);
    this.boundary(0, p);
    for (let it = 0; it < 10; it++) {
      for (let j = 1; j <= ny; j++) {
        for (let i = 1; i <= nx; i++) {
          p[this.ix(i, j)] = (div[this.ix(i, j)] + p[this.ix(i - 1, j)] + p[this.ix(i + 1, j)] + p[this.ix(i, j - 1)] + p[this.ix(i, j + 1)]) * 0.25;
        }
      }
      this.boundary(0, p);
    }
    for (let j = 1; j <= ny; j++) {
      for (let i = 1; i <= nx; i++) {
        u[this.ix(i, j)] -= 0.5 * (p[this.ix(i + 1, j)] - p[this.ix(i - 1, j)]);
        v[this.ix(i, j)] -= 0.5 * (p[this.ix(i, j + 1)] - p[this.ix(i, j - 1)]);
      }
    }
    this.boundary(1, u);
    this.boundary(2, v);
  }

  /** Vorticity confinement: restores the small rolling curls that the grid smooths away. */
  private confine(strength: number, dt: number): void {
    const { nx, ny, u, v, curl } = this;
    for (let j = 1; j <= ny; j++) {
      for (let i = 1; i <= nx; i++) {
        curl[this.ix(i, j)] = (v[this.ix(i + 1, j)] - v[this.ix(i - 1, j)]) * 0.5 - (u[this.ix(i, j + 1)] - u[this.ix(i, j - 1)]) * 0.5;
      }
    }
    for (let j = 2; j < ny; j++) {
      for (let i = 2; i < nx; i++) {
        const dx = Math.abs(curl[this.ix(i + 1, j)]) - Math.abs(curl[this.ix(i - 1, j)]);
        const dy = Math.abs(curl[this.ix(i, j + 1)]) - Math.abs(curl[this.ix(i, j - 1)]);
        const len = Math.sqrt(dx * dx + dy * dy) + 1e-5;
        const w = clamp(curl[this.ix(i, j)], -6, 6);
        u[this.ix(i, j)] += clamp((dy / len) * -w * strength * dt, -0.8, 0.8);
        v[this.ix(i, j)] += clamp((dx / len) * w * strength * dt, -0.8, 0.8);
      }
    }
  }

  /** Semi-Lagrangian advection with bilinear backtrace (unconditionally stable). */
  private advect(mode: 0 | 1 | 2, dest: Float32Array, src: Float32Array, vu: Float32Array, vv: Float32Array, dt: number): void {
    const { nx, ny } = this;
    const k = dt * 26;
    for (let j = 1; j <= ny; j++) {
      for (let i = 1; i <= nx; i++) {
        const id = this.ix(i, j);
        const x = clamp(i - k * vu[id], 0.5, nx + 0.5);
        const y = clamp(j - k * vv[id], 0.5, ny + 0.5);
        const i0 = Math.floor(x);
        const j0 = Math.floor(y);
        const s1 = x - i0;
        const t1 = y - j0;
        dest[id] = (1 - s1) * ((1 - t1) * src[this.ix(i0, j0)] + t1 * src[this.ix(i0, j0 + 1)]) + s1 * ((1 - t1) * src[this.ix(i0 + 1, j0)] + t1 * src[this.ix(i0 + 1, j0 + 1)]);
      }
    }
    this.boundary(mode, dest);
  }

  /** The opening currents for each preset. */
  private choreograph(t: number, dt: number): void {
    const k = dt * 20;
    // Ink per swirl, scaled by time so slow devices do not flood the screen with colour.
    const ink = 3 * dt;
    if (this.preset === "vortex") {
      if (t < 1.15) {
        this.swirl(0.38, 0.48, 0.25, 2.35 * k, 1.45 * k, 0.42 * dt, ink);
        this.swirl(0.62, 0.52, 0.25, -2.35 * k, 1.45 * k, 0.42 * dt, ink);
      }
      if (t > 0.35 && t < 1.75) {
        this.splat(0.2, 0.28, 0.26, -1.6 * k, -1.1 * k, 0.65 * dt, 0.22 * dt);
        this.splat(0.8, 0.72, 0.26, 1.6 * k, 1.1 * k, 0.65 * dt, 0.22 * dt);
      }
    } else if (this.preset === "tidal") {
      const front = clamp(0.08 + t * 0.62, 0.08, 0.96);
      if (t < 1.65) {
        this.splat(front, 0.24, 0.28, 2.4 * k, 0.65 * k, 0.95 * dt, 0.35 * dt);
        this.splat(front - 0.05, 0.54, 0.32, 2.8 * k, -0.35 * k, 1.05 * dt, 0.38 * dt);
        this.splat(front - 0.02, 0.82, 0.28, 2.2 * k, -0.75 * k, 0.92 * dt, 0.32 * dt);
      }
    } else if (t < 1.45) {
      this.swirl(0.5, 0.5, 0.22 + t * 0.14, 1.65 * k, 2.2 * k, 0.78 * dt, ink);
      this.swirl(0.28, 0.72, 0.18, -1.9 * k, 1.3 * k, 0.62 * dt, ink);
      this.swirl(0.74, 0.28, 0.18, 1.9 * k, 1.3 * k, 0.62 * dt, ink);
    }
  }

  /** Skip: clear fast from here on. */
  rush(): void {
    this.rushing = true;
  }

  /** Advances one frame; returns true on the frame the veil finishes opening. */
  step(dt: number): boolean {
    if (this.settled) return false;
    const m = MOTION[this.preset];
    this.elapsed += dt;
    this.choreograph(this.elapsed, dt);

    this.confine(m.vorticity, dt);
    this.project();
    this.uPrev.set(this.u);
    this.vPrev.set(this.v);
    this.advect(1, this.u, this.uPrev, this.uPrev, this.vPrev, dt);
    this.advect(2, this.v, this.vPrev, this.uPrev, this.vPrev, dt);
    const damp = Math.pow(m.damping, dt * 60);
    for (let i = 0; i < this.u.length; i++) {
      this.u[i] *= damp;
      this.v[i] *= damp;
    }
    this.project();

    this.coverPrev.set(this.cover);
    this.pigmentPrev.set(this.pigment);
    this.advect(0, this.cover, this.coverPrev, this.u, this.v, dt);
    this.advect(0, this.pigment, this.pigmentPrev, this.u, this.v, dt);

    // Erode the remainder so no stray blobs linger over the content.
    let erode = 0;
    if (this.rushing) erode = 2.4 * dt;
    else if (this.elapsed > 0.75) erode = (this.elapsed > 1.7 ? 1.45 : 0.42) * dt;
    const pigDecay = Math.pow(0.981, dt * 60);
    let open = 0;
    for (let j = 1; j <= this.ny; j++) {
      for (let i = 1; i <= this.nx; i++) {
        const id = this.ix(i, j);
        let c = this.cover[id] - erode;
        if (this.elapsed > 2.65 || this.rushing) c *= Math.pow(0.25, dt * 4);
        this.cover[id] = clamp(c, 0, 1);
        this.pigment[id] *= pigDecay;
        open += 1 - this.cover[id];
      }
    }
    this.cleared = open / (this.nx * this.ny);
    if (this.cleared > 0.985 || this.elapsed > 3.15) {
      this.settled = true;
      return true;
    }
    return false;
  }

  /** Cover field plus a gradient-lit meniscus at the opening edges, smoothed in two passes. */
  render(): void {
    if (!this.img) return;
    const { veil, accentA: a, accentB: b } = this.palette;
    const data = this.img.data;
    for (let j = 1; j <= this.ny; j++) {
      for (let i = 1; i <= this.nx; i++) {
        const id = this.ix(i, j);
        const c = this.cover[id];
        const pig = clamp(this.pigment[id], 0, 1);
        const gx = this.cover[this.ix(i + 1, j)] - this.cover[this.ix(i - 1, j)];
        const gy = this.cover[this.ix(i, j + 1)] - this.cover[this.ix(i, j - 1)];
        const edge = clamp(Math.sqrt(gx * gx + gy * gy) * 3.1, 0, 1);
        const tint = clamp(pig * 0.45 + edge * 0.85, 0, 1);
        const crest = Math.exp(-(((c - 0.54) / 0.17) ** 2)) * edge;

        const veilAlpha = smoothstep(0.05, 0.68, c);
        const trailAlpha = pig * 0.18 * (1 - veilAlpha);
        const alpha = clamp(veilAlpha + trailAlpha + crest * 0.35, 0, 1);

        const o = ((j - 1) * this.nx + (i - 1)) * 4;
        data[o] = clamp(veil[0] * (1 - tint) + a[0] * tint + b[0] * crest * 0.65, 0, 255);
        data[o + 1] = clamp(veil[1] * (1 - tint) + a[1] * tint + b[1] * crest * 0.65, 0, 255);
        data[o + 2] = clamp(veil[2] * (1 - tint) + a[2] * tint + b[2] * crest * 0.65, 0, 255);
        data[o + 3] = alpha * 255;
      }
    }
    this.simCtx.putImageData(this.img, 0, 0);
    // Two bilinear upscales (grid -> 2x -> screen) give soft, liquid edges.
    this.midCtx.clearRect(0, 0, this.midCanvas.width, this.midCanvas.height);
    this.midCtx.imageSmoothingEnabled = true;
    this.midCtx.drawImage(this.simCanvas, 0, 0, this.midCanvas.width, this.midCanvas.height);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.ctx.drawImage(this.midCanvas, 0, 0, this.canvas.width, this.canvas.height);
  }
}
