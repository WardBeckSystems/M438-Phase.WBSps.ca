/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The phase correlation LED row (8 lamps, 0° … 180°). Each position has the WBS round lamp (xphase_led_N, wbs-only); the
 * McCurdy rectangular segment (xphase_ledr_N, mc-only) is in skins/mccurdy/phase-window.ts.
 *
 * Why: the skin changes with CSS only. Used by: runtime/phase-leds.ts and the XTM's center-console.ts and styleguide.
 */
import { PHASE_LED } from '../../../../src/views/xtm/layout/wbs-layout';

/** Gives the lit and unlit colours of the WBS lamp at position i: red (0 … 1), amber (2 … 3), green (4 … 7). */
export function wbsPhaseColors(i: number): { lit: string; off: string } {
  return {
    lit: i <= 1 ? '#ff4d36' : (i <= 3 ? '#ffb43a' : '#9dff3a'),
    off: i <= 1 ? '#3a1810' : (i <= 3 ? '#3a2810' : '#142e17')
  };
}

/** Gives the SVG of the 8 WBS round lamps with their bezels. */
export function renderPhaseLedRow(): string {
  let ps = '';
  for (let i = 0; i < PHASE_LED.count; i++) {
    const cx = PHASE_LED.x0 + i * PHASE_LED.pitch;
    const cy = PHASE_LED.cy;
    ps += `
              <circle class="wbs-only" cx="${cx}" cy="${cy}" r="22" fill="#08090a" stroke="#25282f" stroke-width="2"/>
              <circle class="wbs-only" id="xphase_led_${i}" cx="${cx}" cy="${cy}" r="17" fill="#142e17"/>`;
  }
  return ps;
}
