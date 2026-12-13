/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The stereo phase correlation in JavaScript (Pearson product-moment, 300 ms integration), and its mapping onto the
 * 8-LED correlation display.
 *
 * Why: the correlation when the WASM is not loaded, and the one LED mapping for the two paths. Used by: the XTM's
 * src/audio/engine/js-levels.ts, wasm-levels.ts and coefficients.ts.
 */

import type { XtmAudioEngine } from '../../../src/audio/audio-engine';
import type { PhaseCorrelationState } from '../../../src/audio/engine/types';

// phaseSideBlock and lissajousBlock moved to phase-side.ts and lissajous-points.ts. This file re-exports them, so the
// imports stay the same.
export { phaseSideBlock } from './phase-side';
export { lissajousBlock } from './lissajous-points';

/** Sets the phase integration coefficient of the engine (300 ms time constant) for the sample rate fs. */
export function computePhaseAlpha(engine: XtmAudioEngine, fs: number): void {
  engine.phaseAlpha = 1.0 - Math.exp(-1.0 / (0.300 * fs));
}

/** Adds one calibrated stereo sample pair to the smoothed products. */
export function phaseAccumulate(st: PhaseCorrelationState, alpha: number, sA: number, sB: number): void {
  st.sL2 += alpha * (sA * sA - st.sL2);
  st.sR2 += alpha * (sB * sB - st.sR2);
  st.sLR += alpha * (sA * sB - st.sLR);
}

/** Gives the correlation (−1.0 … +1.0), or 1.0 when there is no signal. */
export function phaseCorrelationOf(st: PhaseCorrelationState, hasSignal: boolean): number {
  const denom = Math.sqrt(st.sL2 * st.sR2) + 1e-9;
  return hasSignal ? Math.max(-1.0, Math.min(1.0, st.sLR / denom)) : 1.0;
}

/**
 * The upper limits of LEDs 0 … 6 on the correlation scale. A correlation at or below a limit lights that LED; above the
 * last limit, LED 7 lights.
 *
 * Why: one mapping for the JS path (js-levels.ts) and the WASM path (wasm-levels.ts), so that the same signal lights the
 * same LED. The steps are finer near +1.0, where normal stereo programme is, and 0 (not correlated) lights LED 3.
 */
export const PHASE_LED_LIMITS: readonly number[] = [-0.75, -0.50, -0.20, 0.10, 0.40, 0.70, 0.90];

/**
 * Gives the LED (0 = −1.0 out of phase … 7 = +1.0 mono, in phase) for a correlation, or −1 when there is no signal.
 *
 * Why: the JS path and the WASM path both call it, with the limits in PHASE_LED_LIMITS.
 */
export function phaseLedOf(corr: number, hasSignal: boolean): number {
  if (!hasSignal) return -1;
  for (let i = 0; i < PHASE_LED_LIMITS.length; i++) {
    if (corr <= PHASE_LED_LIMITS[i]) return i;
  }
  return PHASE_LED_LIMITS.length;
}
