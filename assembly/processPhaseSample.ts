/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * One sample of the phase correlation integrators.
 *
 * Why: one function per file in the meter DSP (Digital Signal Processing). Used by: the XTM (Ward-Beck XTM console) assembly/core/processBlock.ts, for each sample.
 */
import { phaseAlpha, phaseLeftPower, phaseRightPower, phaseCrossProduct } from "./state";

/** Adds one sample (calibrated input) to the smoothed left², right² and left·right products. Why: the correlation comes from them. */
// @ts-ignore: decorator
@inline
export function processPhaseSample(leftSample: f64, rightSample: f64): void {
  phaseLeftPower += phaseAlpha * (leftSample * leftSample - phaseLeftPower);
  phaseRightPower += phaseAlpha * (rightSample * rightSample - phaseRightPower);
  phaseCrossProduct += phaseAlpha * (leftSample * rightSample - phaseCrossProduct);
}
