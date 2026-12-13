/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * One sample of the phase correlation integrators.
 *
 * Why: one function per file in the meter DSP. Used by: the XTM's assembly/core/processBlock.ts, for each sample.
 */
import { phaseAlpha, phase_sL2, phase_sR2, phase_sLR } from "./state";

/** Adds one sample (calibrated input) to the smoothed L², R² and L·R products. Why: the correlation comes from them. */
// @ts-ignore: decorator
@inline
export function processPhaseSample(sA: f64, sB: f64): void {
  phase_sL2 += phaseAlpha * (sA * sA - phase_sL2);
  phase_sR2 += phaseAlpha * (sB * sB - phase_sR2);
  phase_sLR += phaseAlpha * (sA * sB - phase_sLR);
}
