/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The phase correlation LED (Light-Emitting Diode) row (8 lamps, 0° … 180°). Each position has the WBS (Ward-Beck
 * Systems) round lamp (`xphase_led_N`, `wbs-only`); the McCurdy rectangular segment (`xphase_ledr_N`, `mc-only`) is in
 * skins/mccurdy/phase-window.ts.
 *
 * Why: the skin changes with CSS (Cascading Style Sheets) only. Used by: runtime/phase-leds.ts and the XTM (Ward-Beck
 * XTM console) center-console.ts and styleguide.
 */
import { PHASE_LED } from '../../../../src/views/xtm/layout/wbs-layout';

/** Gives the lit and unlit colours of the WBS lamp at `position`: red (0 … 1), amber (2 … 3), green (4 … 7). */
export function wbsPhaseColors(position: number): { lit: string; off: string } {
  return {
    lit: position <= 1 ? '#ff4d36' : (position <= 3 ? '#ffb43a' : '#9dff3a'),
    off: position <= 1 ? '#3a1810' : (position <= 3 ? '#3a2810' : '#142e17')
  };
}

/** Gives the SVG (Scalable Vector Graphics) of the 8 WBS round lamps with their bezels. */
export function renderPhaseLedRow(): string {
  let lamps = '';
  for (let lampIndex = 0; lampIndex < PHASE_LED.count; lampIndex++) {
    const centreHorizontal = PHASE_LED.x0 + lampIndex * PHASE_LED.pitch;
    const centreVertical = PHASE_LED.cy;
    lamps += `
              <circle class="wbs-only" cx="${centreHorizontal}" cy="${centreVertical}" r="22" fill="#08090a" stroke="#25282f" stroke-width="2"/>
              <circle class="wbs-only" id="xphase_led_${lampIndex}" cx="${centreHorizontal}" cy="${centreVertical}" r="17" fill="#142e17"/>`;
  }
  return lamps;
}
