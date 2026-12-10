/**
 * Phone tilt (device orientation) as a shared, smoothed -1..1 value, so logos and the
 * hero can move with the gyro on mobile. The "rest" angle follows the way the phone is
 * held, slowly, so tilting from any holding angle works and the logos drift back to
 * centre when the phone is held still. Accounts for landscape screen rotation.
 *
 * iOS 13+ only sends orientation events after DeviceOrientationEvent.requestPermission()
 * is called from a tap. So on iOS: we listen at once anyway (if access was already
 * granted this session, events flow straight away), and ask on the first touch anywhere
 * on the page, including the start screen, and on Get Started. touchend is used as well
 * as click because iOS sends no click for taps on plain, non-interactive areas.
 * Android and others start at once.
 *
 * Read gyro.x / gyro.y; gyroActive() says whether a reading arrived recently.
 */

type PermissionFn = () => Promise<"granted" | "denied">;

const RANGE = 16; // degrees of tilt for a full -1..1 swing
const REST_SECONDS = 4; // the rest angle catches up with the held angle over about this long
const STALE_MS = 1500;
/** Gyro motion is switched off site-wide (design choice): nothing listens to the phone's tilt. */
const GYRO_ENABLED = false;

export const gyro = { x: 0, y: 0, last: -1e9 };

let listening = false;
let rest: { a: number; b: number } | null = null;
let lastEvent = 0;
let asked = false;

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
  const now = performance.now();
  // Time-based, so it behaves the same whatever rate the sensor fires at.
  const k = rest ? Math.min(1, (now - lastEvent) / 1000 / REST_SECONDS) : 1;
  lastEvent = now;
  if (!rest) rest = { a, b };
  // Wrap front-back tilt across ±180 so flipping past vertical does not jump.
  let db = b - rest.b;
  if (db > 180) db -= 360;
  else if (db < -180) db += 360;
  rest.a += (a - rest.a) * k;
  rest.b += db * k;
  gyro.x = clamp((a - rest.a) / RANGE);
  gyro.y = clamp((db * (1 - k)) / RANGE);
  gyro.last = now;
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("deviceorientation", onOrientation, { passive: true });
}

/** True if the gyro sent a reading recently. */
export function gyroActive(now = performance.now()): boolean {
  if (!GYRO_ENABLED) return false;
  return now - gyro.last < STALE_MS;
}

/** Start listening; on iOS this asks for permission, so call it from a tap. */
export function requestGyro(): void {
  if (!GYRO_ENABLED) return;
  if (typeof DeviceOrientationEvent === "undefined") return;
  const ask = (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission;
  if (typeof ask === "function") {
    if (asked) return;
    asked = true;
    listen();
    ask.call(DeviceOrientationEvent).then(
      (r) => { if (r !== "granted") asked = false; },
      () => { asked = false; }, // not called from a tap: try again on the next one
    );
  } else {
    listen();
  }
}

/** Touch screens only: start now where no permission is needed, else on the first tap. */
export function initGyro(): void {
  if (!GYRO_ENABLED) return;
  if (typeof DeviceOrientationEvent === "undefined" || !window.matchMedia("(pointer: coarse)").matches) return;
  listen();
  const needsTap = typeof (DeviceOrientationEvent as unknown as { requestPermission?: PermissionFn }).requestPermission === "function";
  if (!needsTap) return;
  const onTap = () => {
    if (gyroActive()) {
      window.removeEventListener("touchend", onTap, true);
      window.removeEventListener("click", onTap, true);
      return;
    }
    requestGyro();
  };
  window.addEventListener("touchend", onTap, true);
  window.addEventListener("click", onTap, true);
}
