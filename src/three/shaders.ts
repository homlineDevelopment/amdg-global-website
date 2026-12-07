/**
 * GLSL source for the liquid river. Imported by src/three/riverScene.ts.
 * The vertex shader displaces a plane into waves plus pointer ripples; the fragment
 * shader paints an iridescent orange-to-gray sheen with depth fade over the black base.
 */

export const RIPPLE_COUNT = 8;

export const riverVertex = /* glsl */ `
  #define RIPPLES ${RIPPLE_COUNT}
  uniform float uTime;
  uniform float uBounce;
  uniform float uAmp;
  uniform vec4 uRipples[RIPPLES]; // xy = uv, z = start time, w = strength
  uniform vec3 uPointer;          // xy = uv, z = hover strength
  varying vec2 vUv;
  varying float vWave;
  varying float vRipple;

  void main() {
    vUv = uv;
    vec3 p = position;
    float flow = vUv.y * 18.0 + uTime * 0.8;
    float w = sin(vUv.x * 14.0 + uTime * 0.9) * 0.35
            + sin(flow) * 0.45
            + sin((vUv.x + vUv.y) * 9.0 - uTime * 0.5) * 0.2;

    // Pointer ripples: rings spreading out from each touch/cursor point.
    float r = 0.0;
    for (int i = 0; i < RIPPLES; i++) {
      vec4 rp = uRipples[i];
      if (rp.w <= 0.0) continue;
      float age = uTime - rp.z;
      if (age < 0.0 || age > 4.0) continue;
      float d = distance(vUv, rp.xy);
      r += sin(d * 90.0 - age * 7.0) * exp(-age * 1.4) * exp(-d * 14.0) * rp.w;
    }
    // Soft swell that follows the cursor.
    float pd = distance(vUv, uPointer.xy);
    r += exp(-pd * pd * 900.0) * uPointer.z * 0.6;

    // Scroll bounce adds extra swell on top of the idle waves.
    p.z += (w * (0.6 + uBounce * 0.8) + r) * uAmp; // local z is world up after the mesh rotation
    vWave = w;
    vRipple = r * uAmp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const riverFragment = /* glsl */ `
  uniform vec3 uOrange;
  uniform vec3 uGray;
  uniform vec3 uBase;
  uniform float uTime;
  uniform float uBounce;
  uniform float uLight; // 1 in light theme: softer orange, lighter liquid
  varying vec2 vUv;
  varying float vWave;
  varying float vRipple;

  void main() {
    float sheen = 0.5 + 0.5 * sin(vWave * 6.0 + vUv.y * 10.0 - uTime * 0.7);
    vec3 iridescent = mix(uOrange, uGray, sheen * 0.5);
    vec3 col = mix(uBase, iridescent, 0.3 + 0.35 * sheen);
    float highlight = smoothstep(0.55, 1.0, vWave * 0.9 + 0.5 + uBounce * 0.2);
    col += uOrange * highlight * 0.35;
    // Ripple crests catch the light.
    col += uOrange * smoothstep(0.02, 0.4, abs(vRipple)) * 0.55;
    // Depth fog: fade the river toward the far edge and the near edge.
    float fade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));
    // Light theme: lift toward the cream base so the page stays readable.
    col = mix(col, mix(uBase, col, 0.55), uLight);
    gl_FragColor = vec4(col, (0.6 + clamp(abs(vRipple), 0.0, 0.3)) * fade * (1.0 - 0.25 * uLight));
  }
`;
