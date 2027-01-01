/**
 * Device-pixel-ratio used by the WebGL renderer for its backing store and all
 * screen↔world math.
 *
 * Desktop keeps the existing 2x cap. Touch-first phone layouts use a lower
 * cap to reduce fragment work, memory bandwidth, and heat on mobile GPUs.
 * A 1.25x backing store uses about 61% fewer pixels than 2x at the same CSS
 * size, while keeping the game readable on a phone display.
 *
 * Every renderer call site that previously read `window.devicePixelRatio`
 * must go through this so canvas size, camera math, and text scaling stay on
 * the same coordinate system.
 */
export function renderDpr(): number {
  const deviceDpr = window.devicePixelRatio || 1;
  const isPhoneLayout =
    (window.matchMedia?.("(pointer: coarse) and (max-width: 767px)").matches ?? false);
  return Math.min(deviceDpr, isPhoneLayout ? 1.25 : 2);
}
