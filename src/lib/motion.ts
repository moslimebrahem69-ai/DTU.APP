/**
 * Motion tokens — the one scale the whole app moves on.
 *
 * 120ms press · 180ms hover · 240ms enter · 320ms sheet · 160ms exit
 *
 * Two curves and only two: `EASE_OUT` decelerates, for things arriving;
 * `EASE_IN` accelerates, for things leaving. No bounce, no elastic, no
 * overshoot. If a component needs a duration or a curve, it takes it from
 * here — nothing invents its own number, so pages cannot drift apart.
 *
 * The same numbers live as CSS custom properties in `index.css`
 * (--dur-*, --ease-*, --stagger-step) for the parts that animate in CSS.
 */

export const MOTION = {
  press: 0.12,
  hover: 0.18,
  enter: 0.24,
  sheet: 0.32,
  exit: 0.16,
} as const;

/** decelerate — things arriving */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** accelerate — things leaving */
export const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

/** A list ripples a few tens of milliseconds per item, then stops: the
 *  tenth row does not wait 400ms for its turn. */
export const STAGGER_STEP = 0.04;
export const STAGGER_MAX = 6;

export const staggerDelay = (index: number) => Math.min(index, STAGGER_MAX) * STAGGER_STEP;

/** entrance for one item of a staggered list */
export const enterTransition = (index = 0) => ({
  duration: MOTION.enter,
  ease: EASE_OUT,
  delay: staggerDelay(index),
});

export const enterState = { opacity: 0, y: 6 };
export const enterDone = { opacity: 1, y: 0 };

export const exitTransition = { duration: MOTION.exit, ease: EASE_IN };
export const hoverTransition = { duration: MOTION.hover, ease: EASE_OUT };
export const pressTransition = { duration: MOTION.press, ease: EASE_OUT };
export const sheetTransition = { duration: MOTION.sheet, ease: EASE_OUT };

/** True when the person asked the system for less movement. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
