/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Calculates the phase correlation from the smoothed products.
 *
 * Why: one function per file in the meter DSP. Used by: the XTM's assembly/core/processBlock.ts, once for each block.
 */
import { PHASE_DENOM_EPS } from "./constants";
import { phase_sL2, phase_sR2, phase_sLR, phase_corr } from "./state";

/** Sets phase_corr: the normalized correlation (−1 … +1) of the smoothed products, or +1 when there is no signal. Why: silence shows as in phase. */
// @ts-ignore: decorator
@inline
export function updatePhaseCorrelation(hasSignal: boolean): void {
  const denom: f64 = Math.sqrt(phase_sL2 * phase_sR2) + PHASE_DENOM_EPS;
  phase_corr = hasSignal ? Math.max(-1.0, Math.min(1.0, phase_sLR / denom)) : 1.0;
}
