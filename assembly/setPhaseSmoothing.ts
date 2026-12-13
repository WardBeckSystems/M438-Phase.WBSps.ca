/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Sets the smoothing of the phase correlation integrators for the sample period.
 *
 * Why: one function per file in the meter DSP. Used by: the XTM's assembly/core/initDsp.ts.
 */
import { PHASE_SMOOTHING_TAU_S } from "./constants";
import { phaseAlpha } from "./state";

/** Calculates the one-pole smoothing coefficient of the integrators for the sample period dt. Why: the time constant stays 300 ms at each sample rate. */
// @ts-ignore: decorator
@inline
export function setPhaseSmoothing(dt: f64): void {
  phaseAlpha = 1.0 - Math.exp(-dt / PHASE_SMOOTHING_TAU_S);
}
