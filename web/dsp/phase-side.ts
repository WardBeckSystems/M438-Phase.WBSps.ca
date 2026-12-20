/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Finds the side of in-phase (LEAD or LAG) that the right channel is on.
 *
 * Why: the correlation is cos φ and cannot show the side; the MXL (Media eXchange Layer) COS φ meter needs it. Used by:
 * phase-correlation.ts (it re-exports it), and through it the XTM (Ward-Beck XTM console) src/audio/engine/js-levels.ts
 * and wasm-levels.ts.
 */

import type { PhaseCorrelationState } from '../../../src/audio/engine/types';

/**
 * Gives LEAD (−1) or LAG (+1): the side of in-phase that the right channel is on. For a sine with right behind left by
 * φ, the mean of left · (the change of right over time) is ½·ω·sin φ, so its sign is the side. One pass over the block,
 * smoothed over 300 milliseconds as the
 * correlation. The side stays the same while sin φ is too small to tell.
 */
export function phaseSideBlock(state: PhaseCorrelationState, inputLeft: Float32Array, inputRight: Float32Array, sampleRate: number): number {
  const sampleCount = inputLeft.length;
  if (!sampleCount) return state.side;
  let leftTimesRightChange = 0, leftPower = 0, rightChangePower = 0, earlierRight = state.prevR;
  for (let sampleIndex = 0; sampleIndex < sampleCount; sampleIndex++) {
    const left = inputLeft[sampleIndex]!, right = inputRight[sampleIndex]!, rightChange = right - earlierRight;
    earlierRight = right;
    leftTimesRightChange += left * rightChange; leftPower += left * left; rightChangePower += rightChange * rightChange;
  }
  state.prevR = earlierRight;
  const smoothing = 1 - Math.exp(-sampleCount / (0.3 * sampleRate));
  state.sLdR += smoothing * (leftTimesRightChange / sampleCount - state.sLdR);
  state.sLL += smoothing * (leftPower / sampleCount - state.sLL);
  state.sdR2 += smoothing * (rightChangePower / sampleCount - state.sdR2);
  const sin = state.sLdR / (Math.sqrt(state.sLL * state.sdR2) + 1e-12);
  if (Math.abs(sin) > 0.03) state.side = sin > 0 ? 1 : -1;
  return state.side;
}
