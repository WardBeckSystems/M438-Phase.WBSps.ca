/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The constants of the stereo phase correlation meter in the meter DSP.
 *
 * Why: one place for the time constant. Used by: setPhaseSmoothing.ts, updatePhaseCorrelation.ts.
 */

/** The time constant of the correlation integrators, in s (approx. 300 ms). */
export const PHASE_SMOOTHING_TAU_S: f64 = 0.300;
/** A small value added to the denominator. Why: no division by zero in silence. */
export const PHASE_DENOM_EPS: f64 = 1e-9;
