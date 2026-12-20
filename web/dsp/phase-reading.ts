/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The reading of the PHASE meter: the measured correlation, or no reading.
 *
 * Why: a meter must not show a made-up value. Before, a frame without a correlation got one from the level difference,
 * and silence read +1. No imports, so that Node can test it. Used by: ../phase-meter.ts and the XTM (Ward-Beck XTM console)
 * src/views/data-stream-view.ts.
 */

/** Gives the measured correlation (−1 … +1) of a frame, or null when it has no signal or no measured correlation. */
export function measuredPhase(levels: { phaseCorrelation?: number | null; hasAudio?: boolean } | null | undefined): number | null {
  const correlation = levels?.phaseCorrelation;
  return levels?.hasAudio && typeof correlation === 'number' && Number.isFinite(correlation) ? Math.max(-1, Math.min(1, correlation)) : null;
}

/** The position of the needle with no reading, on the −1 … +1 scale: just past OUT, off the scale. Why: at −1, 0 or +1 it would be a reading. */
export const PHASE_REST = -1.1;

/** Gives the position of the needle for a reading (null: PHASE_REST). */
export const phaseNeedleAt = (correlation: number | null): number => (correlation === null || !Number.isFinite(correlation) ? PHASE_REST : Math.max(-1, Math.min(1, correlation)));
