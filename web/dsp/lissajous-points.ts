/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Takes the points of the Lissajous trace from a block.
 *
 * Why: the MXL Lissajous meter draws a fixed number of points for each frame. Used by: phase-correlation.ts (it
 * re-exports it), and through it the XTM's src/audio/engine/js-levels.ts and wasm-levels.ts.
 */

import type { PhaseCorrelationState } from '../../../src/audio/engine/types';

/**
 * Puts the block's L, R pairs at an even step into st.xy (LISSAJOUS_POINTS of them, interleaved) for the X-Y meter of
 * the MXL phase unit (web/mxl-lissajous.ts), and gives the buffer.
 */
export function lissajousBlock(st: PhaseCorrelationState, inputL: Float32Array, inputR: Float32Array): Float32Array {
  const xy = st.xy, n = xy.length >> 1, len = Math.min(inputL.length, inputR.length);
  if (!len) return xy;
  for (let i = 0; i < n; i++) {
    const k = Math.min(len - 1, Math.floor(((i + 0.5) * len) / n));
    xy[2 * i] = inputL[k]!;
    xy[2 * i + 1] = inputR[k]!;
  }
  return xy;
}
