/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The state of the phase correlation: the smoothing coefficient, the three smoothed products and the correlation.
 *
 * Why: the DSP (Digital Signal Processing) state is in globals, separate from the functions. Used by: the other files in
 * assembly/ and the XTM (Ward-Beck XTM console) assembly/core/processBlock.ts (it reads `phase_corr`, so that name stays).
 */
export let phaseAlpha: f64 = 0.0;
export let phaseLeftPower: f64 = 0.0;
export let phaseRightPower: f64 = 0.0;
export let phaseCrossProduct: f64 = 0.0;
export let phase_corr: f64 = 1.0;
