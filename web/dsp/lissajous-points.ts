/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Takes the points of the Lissajous trace from a block.
 *
 * Why: the MXL (Media eXchange Layer) Lissajous meter draws a fixed number of points for each frame. Used by:
 * phase-correlation.ts (it re-exports it), and through it the XTM (Ward-Beck XTM console) src/audio/engine/js-levels.ts
 * and wasm-levels.ts.
 */

import type { PhaseCorrelationState } from '../../../src/audio/engine/types';

/**
 * Puts the block's newest left, right pairs into `state.lissajousPairs` (LISSAJOUS_POINTS of them, interleaved) for the X-Y meter of
 * the MXL phase unit (web/mxl-lissajous.ts), and gives the buffer.
 */
export function lissajousBlock(state: PhaseCorrelationState, inputLeft: Float32Array, inputRight: Float32Array): Float32Array {
  const points = state.lissajousPairs, pointCount = points.length >> 1, sampleCount = Math.min(inputLeft.length, inputRight.length);
  if (!sampleCount) return points;
  // The newest consecutive samples, so that the beam moves as the signal does; a shorter block is stretched over the points.
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex++) {
    const sampleIndex = sampleCount >= pointCount ? sampleCount - pointCount + pointIndex : Math.floor((pointIndex * sampleCount) / pointCount);
    points[2 * pointIndex] = inputLeft[sampleIndex]!;
    points[2 * pointIndex + 1] = inputRight[sampleIndex]!;
  }
  return points;
}
