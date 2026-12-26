/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Sets the phase correlation LEDs (Light-Emitting Diodes) in each frame (the WBS (Ward-Beck Systems) round lamps or the
 * McCurdy red segments).
 *
 * Why: the colours are in the skins; this file only lights one LED. Used by: the XTM (Ward-Beck XTM console)
 * src/views/xtm-view.ts.
 */
import { wbsPhaseColors } from '../skins/wbs/phase-leds';
import { MC_PHASE_ON, MC_PHASE_OFF } from '../skins/mccurdy/phase-window';

/** Gives the change key: the lit position, plus 100 for the McCurdy skin. Why: the view paints again only after a change. */
export function phaseLedKey(led: number, mcCurdy: boolean): number {
  return led + (mcCurdy ? 100 : 0);
}

/** Lights LED `led` of the eight and sets the others off, in the colours of the skin. Why: the console's phase LED row. */
export function paintPhaseLeds(elements: (SVGElement | null)[], led: number, on: boolean, mcCurdy: boolean): void {
  for (let ledIndex = 0; ledIndex < 8; ledIndex++) {
    const element = elements[ledIndex];
    if (!element) continue;
    const isLit = on && ledIndex === led;
    const wardBeck = wbsPhaseColors(ledIndex);
    const litColor = mcCurdy ? MC_PHASE_ON : wardBeck.lit;
    const offColor = mcCurdy ? MC_PHASE_OFF : wardBeck.off;
    element.setAttribute('fill', isLit ? litColor : offColor);
    element.toggleAttribute('data-lit', isLit); // The line-drawing looks take the colours away: they tell the lit lamp by this.
    if (isLit) element.setAttribute('filter', 'url(#xledglow)');
    else element.removeAttribute('filter');
  }
}
