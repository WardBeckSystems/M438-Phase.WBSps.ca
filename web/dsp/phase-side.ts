/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Finds the side of in-phase (LEAD or LAG) that the right channel is on.
 *
 * Why: the correlation is cos φ and cannot show the side; the MXL COS φ meter needs it. Used by: phase-correlation.ts
 * (it re-exports it), and through it the XTM's src/audio/engine/js-levels.ts and wasm-levels.ts.
 */

import type { PhaseCorrelationState } from '../../../src/audio/engine/types';

/**
 * Gives LEAD (−1) or LAG (+1): the side of in-phase that the right channel is on. For a sine with R behind L by φ, the
 * mean of L·dR/dt is ½·ω·sin φ, so its sign is the side. One pass over the block, smoothed over 300 ms as the
 * correlation. The side stays the same while sin φ is too small to tell.
 */
export function phaseSideBlock(st: PhaseCorrelationState, inputL: Float32Array, inputR: Float32Array, fs: number): number {
  const len = inputL.length;
  if (!len) return st.side;
  let ldr = 0, ll = 0, dr2 = 0, prev = st.prevR;
  for (let i = 0; i < len; i++) {
    const l = inputL[i]!, r = inputR[i]!, d = r - prev;
    prev = r;
    ldr += l * d; ll += l * l; dr2 += d * d;
  }
  st.prevR = prev;
  const a = 1 - Math.exp(-len / (0.3 * fs));
  st.sLdR += a * (ldr / len - st.sLdR);
  st.sLL += a * (ll / len - st.sLL);
  st.sdR2 += a * (dr2 / len - st.sdR2);
  const sin = st.sLdR / (Math.sqrt(st.sLL * st.sdR2) + 1e-12);
  if (Math.abs(sin) > 0.03) st.side = sin > 0 ? 1 : -1;
  return st.side;
}
