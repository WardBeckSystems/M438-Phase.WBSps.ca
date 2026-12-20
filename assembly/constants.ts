/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The constants of the stereo phase correlation meter in the meter DSP (Digital Signal Processing).
 *
 * Why: one place for the time constant. Used by: setPhaseSmoothing.ts, updatePhaseCorrelation.ts.
 */

/** The time constant of the correlation integrators, in seconds (about 300 milliseconds). */
export const PHASE_SMOOTHING_TIME_CONSTANT_SECONDS: f64 = 0.300;
/** A small value added to the denominator. Why: no division by zero in silence. */
export const PHASE_DENOMINATOR_FLOOR: f64 = 1e-9;
