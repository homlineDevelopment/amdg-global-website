/**
 * Phone tilt (device orientation) as a shared, smoothed -1..1 value, so logos and the
 * hero can move with the gyro on mobile. The "rest" angle follows the way the phone is
 * held, slowly, so tilting from any holding angle works and the logos drift back to
 * centre when the phone is held still. Accounts for landscape screen rotation.
 *
 * iOS 13+ only sends orientation events after DeviceOrientationEvent.requestPermission()
 * is called from a tap: requestGyro() is called from the Get Started button (Intro) and
 * on the first tap anywhere, so it works on deep links too. Elsewhere it starts at once.
 *
 * Read gyro.x / gyro.y; gyroActive() says whether a reading arrived recently.
 */

type PermissionFn = () => Promise<"granted" | "denied">;

const RANGE = 22; // degrees of tilt for a full -1..1 swing
const REST_FOLLOW = 0.012; // how fast the rest angle follows the held angle (per event)
const STALE_MS = 1500;

export const gyro = { x: 0, y: 0, last: -1e9 };

let listening = false;
let rest: { a: number; b: number } | null = null;

function clamp(v: number) {
  return Math.max(-1, Math.min(1, v));
}

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta == null || e.gamma == null) return;
  const angle = screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0;
  // a: left-right tilt, b: front-back tilt, as seen on the current screen.
  let a = e.gamma;
  let b = e.beta;
  if (angle === 90) [a, b] = [e.beta, -e.gamma];
  else if (angle === -90 || angle === 270) [a, b] = [-e.beta, e.gamma];
  if (!rest) rest = { a, b };
  rest.a += (a - rest.a) * REST_FOLLOW;
  rest.b += (b - rest.b) * REST_FOLLOW;
  gyro.x = clamp((a - rest.a) / RANGE);
  gyro.y = clamp((b - rest.b) / RANGE);
  gyro.last = performance.now();
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("deviceorientation", onOrientation, { passive: true });
}

/** True if the gyro sent a reading recently. */
export function gyroActive(now = performance.now()): boolean {
  return now - gyro.last < STALE_MS;
}

/** Start listening; on iOS this asks for permission, so call it from a tap. */
export function requestGyro(): void {
  if (listening || typeof DeviceOrientationEvent === "undefined") return;
  const ask = (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission;
  if (typeof ask === "function") {
    ask.call(DeviceOrientationEvent).then((r) => r === "granted" && listen(), () => {});
  } else {
    listen();
  }
}

/** Touch screens only: start now where no permission is needed, else on the first tap. */
export function initGyro(): void {
  if (typeof DeviceOrientationEvent === "undefined" || !window.matchMedia("(pointer: coarse)").matches) return;
  const needsTap = typeof (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission === "function";
  if (!needsTap) {
    listen();
    return;
  }
  const onTap = () => {
    window.removeEventListener("click", onTap, true);
    requestGyro();
  };
  window.addEventListener("click", onTap, true);
}
