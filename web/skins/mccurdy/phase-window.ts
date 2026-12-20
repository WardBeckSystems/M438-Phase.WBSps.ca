/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The McCurdy skin: a red LED window with 8 rectangular phase correlation segments (class mc-only).
 *
 * Why: the McCurdy console has segments, not round lamps. Used by: runtime/phase-leds.ts and the XTM (Ward-Beck XTM console)
 * src/views/xtm/shell/center-console.ts and src/styleguide/controls.ts.
 */
import { PHASE_LED } from '../../../../src/views/xtm/layout/wbs-layout';

/** The unlit colour of the McCurdy phase segments. */
export const MC_PHASE_OFF = '#4a1a17';
/** The lit colour of the McCurdy phase segments. */
export const MC_PHASE_ON = '#ff2d1f';

/** Gives the SVG (Scalable Vector Graphics) of the McCurdy phase window and its 8 segments. */
export function renderMcPhaseWindow(): string {
  let segments = '';
  for (let segmentIndex = 0; segmentIndex < PHASE_LED.count; segmentIndex++) {
    const centreHorizontal = PHASE_LED.x0 + segmentIndex * PHASE_LED.pitch;
    const centreVertical = PHASE_LED.cy;
    segments += `
      <rect class="mc-only mc-com-only mc-phase-seg" id="xphase_ledr_${segmentIndex}" x="${(centreHorizontal - 16).toFixed(1)}" y="${(centreVertical - 10).toFixed(1)}" width="32" height="20" rx="2.5" fill="${MC_PHASE_OFF}" stroke="#2b0d0c" stroke-width="1"/>`;
  }
  return `<g class="mc-only mc-com-only">
          <rect x="1408" y="24" width="384" height="36" rx="3" fill="#171719" stroke="#5c5952" stroke-width="1.5"/>
          <rect x="1413" y="28" width="374" height="28" fill="url(#mc_led)"/>
          ${segments}
        </g>`;
}

/** The SVG of the McCurdy phase window, made once. Why: it never changes. */
export const MC_PHASE_WINDOW = renderMcPhaseWindow();
