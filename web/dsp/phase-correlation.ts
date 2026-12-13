/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The stereo phase correlation in JavaScript (Pearson product-moment, 300 ms integration), and its mapping onto the
 * 8-LED correlation display.
 *
 * Why: the correlation when the WASM is not loaded, and the LED position for the two paths. Used by: the XTM's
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

/** Gives the LED (0 = −1.0 out of phase … 7 = +1.0 mono, in phase) for a correlation with the thresholds of the JS path, or −1 when there is no signal. */
export function phaseLedOf(corr: number, hasSignal: boolean): number {
  let pLed = -1;
  if (hasSignal) {
    if (corr <= -0.75) pLed = 0;
    else if (corr <= -0.50) pLed = 1;
    else if (corr <= -0.20) pLed = 2;
    else if (corr <= 0.10)  pLed = 3;
    else if (corr <= 0.40)  pLed = 4;
    else if (corr <= 0.70)  pLed = 5;
    else if (corr <= 0.90)  pLed = 6;
    else pLed = 7;
  }
  return pLed;
}

/** Gives the LED for a correlation with the linear mapping of the WASM path, or −1 when there is no audio. */
export function phaseLedLinear(corr: number, hasAudio: boolean): number {
  let pIdx = Math.round((corr + 1.0) * 3.5);
  if (pIdx < 0) pIdx = 0;
  if (pIdx > 7) pIdx = 7;
  return hasAudio ? pIdx : -1;
}
