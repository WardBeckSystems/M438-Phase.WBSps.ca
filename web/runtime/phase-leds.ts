/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Sets the phase correlation LEDs in each frame (the WBS round lamps or the McCurdy red segments).
 *
 * Why: the colours are in the skins; this file only lights one LED. Used by: the XTM's src/views/xtm-view.ts.
 */
import { wbsPhaseColors } from '../skins/wbs/phase-leds';
import { MC_PHASE_ON, MC_PHASE_OFF } from '../skins/mccurdy/phase-window';

/** Gives the change key: the lit position, plus 100 for the McCurdy skin. Why: the view paints again only after a change. */
export function phaseLedKey(led: number, mc: boolean): number {
  return led + (mc ? 100 : 0);
}

/** Lights LED `led` of the eight and sets the others off, in the colours of the skin. Why: the console's phase LED row. */
export function paintPhaseLeds(els: (SVGElement | null)[], led: number, on: boolean, mc: boolean): void {
  for (let i = 0; i < 8; i++) {
    const el = els[i];
    if (!el) continue;
    const isLit = on && i === led;
    const wbs = wbsPhaseColors(i);
    const litColor = mc ? MC_PHASE_ON : wbs.lit;
    const offColor = mc ? MC_PHASE_OFF : wbs.off;
    el.setAttribute('fill', isLit ? litColor : offColor);
    if (isLit) el.setAttribute('filter', 'url(#xledglow)');
    else el.removeAttribute('filter');
  }
}
