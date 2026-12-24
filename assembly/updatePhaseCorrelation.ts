/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Calculates the phase correlation from the smoothed products.
 *
 * Why: one function per file in the meter DSP (Digital Signal Processing). Used by: the XTM (Ward-Beck XTM console) assembly/core/processBlock.ts, once for each block.
 */
import { PHASE_DENOMINATOR_FLOOR } from "./constants";
import { phaseLeftPower, phaseRightPower, phaseCrossProduct, phaseCorrelation } from "./state";

/** Sets `phaseCorrelation`: the normalized correlation (−1 … +1) of the smoothed products, or +1 when there is no signal. Why: silence shows as in phase. */
// @ts-ignore: decorator
@inline
export function updatePhaseCorrelation(hasSignal: boolean): void {
  const denominator: f64 = Math.sqrt(phaseLeftPower * phaseRightPower) + PHASE_DENOMINATOR_FLOOR;
  phaseCorrelation = hasSignal ? Math.max(-1.0, Math.min(1.0, phaseCrossProduct / denominator)) : 1.0;
}
