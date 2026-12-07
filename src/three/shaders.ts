/**
 * GLSL for the water. Imported by src/three/riverScene.ts.
 *
 * Surface (waterVertex / waterFragment):
 *   - Five directional swells (summed sines with analytic slopes) give the base motion.
 *   - A GPU height-field simulation (simStep / simDrop) adds interactive ripples that
 *     spread, interfere, and die out like real water. The vertex shader displaces by it;
 *     the fragment shader takes its slope for the normal.
 *   - Shading: Fresnel mix between deep water and a reflected sunset sky, a sharp sun
 *     glitter path, and a warm glow through wave crests. Faded at the near and far edges.
 *
 * Simulation (simStep / simDrop): classic wave equation on a texture
 * (r = height, g = velocity), one step per 1/60 s, with drops stamped in by simDrop.
 */

export const PLANE_W = 40;
export const PLANE_H = 30;

export const waterVertex = /* glsl */ `
  uniform float uTime;
  uniform float uBounce;
  uniform float uAmp;
  uniform float uSimAmp;
  uniform sampler2D uSim;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec2 vSlope;
  varying float vHeight;

  // One swell: returns (height, d/dx, d/dy) for direction d, wavenumber k, speed sp, amplitude a.
  vec3 swell(vec2 p, vec2 d, float k, float sp, float a) {
    float ph = dot(d, p) * k + uTime * sp;
    return vec3(a * sin(ph), a * k * cos(ph) * d);
  }

  void main() {
    vUv = uv;
    vec2 p = position.xy;
    vec3 w = swell(p, normalize(vec2(0.7, -0.7)), 0.32, 0.7, 0.34)
           + swell(p, normalize(vec2(0.2, 1.0)), 0.55, 1.1, 0.26)
           + swell(p, normalize(vec2(-0.6, 0.8)), 0.92, 1.5, 0.14)
           + swell(p, normalize(vec2(0.9, 0.4)), 1.45, 1.9, 0.07)
           + swell(p, normalize(vec2(-0.3, -1.0)), 2.2, 2.4, 0.04);
    // Scrolling swells the sea a little (uBounce from the scroll spring).
    float amp = (0.75 + uBounce * 0.6) * uAmp;
    float sim = texture2D(uSim, uv).r * uSimAmp;
    float h = w.x * amp + sim;
    vSlope = w.yz * amp;
    vHeight = h;
    vec4 wp = modelMatrix * vec4(p, h, 1.0); // local z is world up after the mesh rotation
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const waterFragment = /* glsl */ `
  #define PLANE_W ${PLANE_W.toFixed(1)}
  #define PLANE_H ${PLANE_H.toFixed(1)}
  uniform sampler2D uSim;
  uniform vec2 uSimTexel;
  uniform float uSimAmp;
  uniform mat3 uModelRot;
  uniform vec3 uSunDir;
  uniform vec3 uDeep;
  uniform vec3 uSkyLow;
  uniform vec3 uSkyHigh;
  uniform vec3 uSun;
  uniform vec3 uGlow;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec2 vSlope;
  varying float vHeight;

  void main() {
    // Slope of the interactive ripples (central differences on the sim texture).
    float hL = texture2D(uSim, vUv - vec2(uSimTexel.x, 0.0)).r;
    float hR = texture2D(uSim, vUv + vec2(uSimTexel.x, 0.0)).r;
    float hD = texture2D(uSim, vUv - vec2(0.0, uSimTexel.y)).r;
    float hU = texture2D(uSim, vUv + vec2(0.0, uSimTexel.y)).r;
    vec2 simSlope = vec2((hR - hL) / (2.0 * uSimTexel.x * PLANE_W), (hU - hD) / (2.0 * uSimTexel.y * PLANE_H)) * uSimAmp;

    // Fine capillary ripples, too small for the mesh: slope-only detail. Several
    // directions with irrational ratios avoid a regular pattern, and the detail fades
    // with distance so it never aliases into stripes near the horizon.
    vec2 q = vUv * vec2(PLANE_W, PLANE_H);
    float dist = length(cameraPosition - vWorldPos);
    float near = smoothstep(16.0, 5.0, dist);
    vec2 det = vec2(0.0);
    vec2 d1 = normalize(vec2(0.8, 0.6));   det += d1 * 0.050 * cos(dot(d1, q) * 5.3 + uTime * 2.7);
    vec2 d2 = normalize(vec2(-0.5, 0.9));  det += d2 * 0.040 * cos(dot(d2, q) * 7.9 + uTime * 3.6 + 1.7);
    vec2 d3 = normalize(vec2(0.95, -0.3)); det += d3 * 0.030 * cos(dot(d3, q) * 11.3 + uTime * 4.4 + 4.1);
    vec2 d4 = normalize(vec2(-0.9, -0.45)); det += d4 * 0.022 * cos(dot(d4, q) * 14.7 + uTime * 5.1 + 2.3);
    det *= near;

    vec2 slope = vSlope + simSlope + det;
    vec3 N = normalize(uModelRot * normalize(vec3(-slope, 1.0)));
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdV = max(dot(N, V), 0.0);

    // Fresnel: water reflects more at grazing angles (far away), shows its depth up close.
    float fres = 0.04 + 0.96 * pow(1.0 - NdV, 5.0);
    vec3 R = reflect(-V, N);
    float sunR = max(dot(R, uSunDir), 0.0);
    vec3 sky = mix(uSkyLow, uSkyHigh, smoothstep(-0.02, 0.55, R.y));
    sky += uGlow * pow(sunR, 14.0) * 0.6;     // warm halo around the sun
    sky += uSun * pow(sunR, 900.0) * 7.0;     // glitter path

    // Deep water, lit from below at the thin wave crests.
    vec3 deep = uDeep + uGlow * 0.22 * smoothstep(0.15, 0.9, vHeight);
    vec3 col = mix(deep, sky, clamp(fres * 1.1 + 0.14, 0.0, 1.0));

    // Sharp specular highlight from the sun.
    vec3 H = normalize(uSunDir + V);
    col += uSun * pow(max(dot(N, H), 0.0), 260.0) * 1.4;

    // Fade at the near and far edges of the plane.
    float fade = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
    gl_FragColor = vec4(col, fade * uOpacity);
  }
`;

/** Full-screen quad for the simulation passes. */
export const simVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** One wave-equation step: height moves toward the neighbour average, with damping. */
export const simStep = /* glsl */ `
  uniform sampler2D uState;
  uniform vec2 uTexel;
  varying vec2 vUv;
  void main() {
    vec4 s = texture2D(uState, vUv);
    float avg = (
      texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r +
      texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r +
      texture2D(uState, vUv + vec2(0.0, uTexel.y)).r +
      texture2D(uState, vUv - vec2(0.0, uTexel.y)).r
    ) * 0.25;
    float v = (s.g + (avg - s.r) * 2.0) * 0.986;
    float h = (s.r + v) * 0.998;
    gl_FragColor = vec4(h, v, 0.0, 1.0);
  }
`;

/** Stamps a smooth drop (raised cosine) into the height field. */
export const simDrop = /* glsl */ `
  uniform sampler2D uState;
  uniform vec4 uDrop;   // xy = uv, z = radius (in uv.x units), w = strength
  uniform vec2 uAspect; // squares the drop on the non-square plane
  varying vec2 vUv;
  void main() {
    vec4 s = texture2D(uState, vUv);
    float d = length((vUv - uDrop.xy) * uAspect);
    float drop = max(0.0, 1.0 - d / uDrop.z);
    s.r += (0.5 - 0.5 * cos(drop * 3.14159265)) * uDrop.w;
    gl_FragColor = s;
  }
`;
