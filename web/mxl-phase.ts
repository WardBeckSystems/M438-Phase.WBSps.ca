/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The phase meter of the MXL (Media eXchange Layer) centre unit: a COS φ panel meter (user, 2026-12-04: "the phase meter in the middle …
 * centred", from a contact sheet of power-factor meters). A stereo correlation is cos φ, so the dial reads it directly:
 * 1 (in phase) at the middle of the sweep, LEAD to the left, LAG to the right, out to −1 at the two ends (red, out of
 * phase). The side comes from phaseSideBlock (web/dsp/phase-side.ts).
 *
 * It has the same housing as the MXL VU (Volume Unit) and PPM (Peak Programme Meter) meters (mxl-variants.ts) and changes with them on a logo click, but it
 * is always centred (user, 2026-12-04: "phase should be centered"): where they have a quadrant (the pivot in a corner),
 * it has the DIN square of the same size, with its pivot in the middle and 1 at the top. The caption is PHASE (user,
 * 2026-12-05). It has the size of the VU and PPM meters, at the left of the centre unit, next to the Lissajous meter
 * (mxl-lissajous.ts); the VFD (Vacuum Fluorescent Display), knobs and keys are at the right (shell/center-console.ts).
 * Why: the MXL theme shows the phase as a power-factor meter. Used by: the XTM (Ward-Beck XTM console)
 * src/views/xtm/shell/center-console.ts
 * (renderMxlPhaseMeter), src/views/xtm-view.ts (MxlPhaseNeedle) and mxl-lissajous.ts (centred).
 */
import { SCALE_RADIUS } from '../../src/views/xtm/layout/wbs-layout';
import { tickLine } from '../../src/views/xtm/lib/svg';
import { VU_RED } from '../../src/meters/vu-scale';
import { mxlSquareGeometry, MXL_FULL, widePolar, centreHousingBack, centreHousingFront, faceCentre } from '../../src/views/xtm/meter/mxl-square';
import { mxlVariant, MXL_VARIANTS, mxlCosineScale, type MxlVariant, type MxlCosineScale } from '../../src/views/xtm/meter/mxl-variants';

/** The position: the left of the centre unit, next to the Lissajous meter, as big as the VU and PPM meters (user, 2026-12-05: "phase the same height and width as the others"). */
const MXL_PHASE = { cx: 1192, cy: 210, side: MXL_FULL } as const;
/** The clip-path id number of this meter. */
const ID = 9;
/** The ink of the MXL face. */
const WHITE = '#ffffff';
/** The widest φ of each range (a click on the caption changes it): full ±180° (cos −1), the power factor ±60° of the contact sheet (cos .5, user 2026-12-04: "some scale options"). */
const SPAN: Record<MxlCosineScale, number> = { full: 180, pf: 60 };
/** Gives a function that maps φ (degrees, LEAD − … + LAG) onto the ±45° law that the housing widens, stopped at the ends of the range. */
const lawOf = (cosineScale: MxlCosineScale) => (phaseAngle: number) => (Math.max(-SPAN[cosineScale], Math.min(SPAN[cosineScale], phaseAngle)) * 45) / SPAN[cosineScale];

/** The cos φ marks of each range: the major marks with labels, and the minor marks between them. */
const MARKS: Record<MxlCosineScale, { major: number[]; minor: number[] }> = {
  full: { major: [1, 0.9, 0.7, 0.5, 0, -0.5, -1], minor: [0.95, 0.8, 0.6, 0.4, 0.3, 0.2, 0.1, -0.1, -0.2, -0.3, -0.4, -0.6, -0.7, -0.8, -0.9] },
  pf: { major: [1, 0.9, 0.8, 0.7, 0.6, 0.5], minor: [0.98, 0.95, 0.85, 0.75, 0.65, 0.55] },
};
/** Gives φ in degrees for a cos φ. */
const degreesOf = (cosine: number) => (Math.acos(cosine) * 180) / Math.PI;
/** Gives the label of a cos φ mark (1, 0, −1, .9, −.5 …). */
const label = (cosine: number) => (cosine === 1 ? '1' : cosine === 0 ? '0' : cosine === -1 ? '−1' : `${cosine < 0 ? '−' : ''}.${Math.round(Math.abs(cosine) * 10)}`);

/** Gives the housing of the phase meter: the selected one, but a quadrant becomes the centred DIN square and a bend the round dial. Why: the phase meter is always centred. */
export function centred(variant: MxlVariant): MxlVariant {
  // A quadrant: the DIN (Deutsches Institut für Normung) square. A bend (round, corner pivot): the round dial of its size.
  if (variant.housing === 'quad') return MXL_VARIANTS.find((candidate) => candidate.housing === 'din')!;
  if (variant.housing === 'bend') return MXL_VARIANTS.find((candidate) => candidate.housing === 'round' && candidate.size <= variant.size) ?? MXL_VARIANTS[0]!;
  return variant;
}

/** Gives the SVG (Scalable Vector Graphics) of the COS φ meter (housing, scale, needle at rest). Why: the centre unit of the MXL theme. */
export function renderMxlPhaseMeter(isPowered: boolean): string {
  const variant = centred(mxlVariant());
  const cosineScale = mxlCosineScale();
  const law = lawOf(cosineScale);
  const span = SPAN[cosineScale];
  const { major, minor } = MARKS[cosineScale];
  const geometry = mxlSquareGeometry(MXL_PHASE.cx, MXL_PHASE.cy, variant, MXL_PHASE.side);
  const [pivotHorizontal, pivotVertical] = geometry.pivot;
  const [faceLeft, faceTop, faceWidth, faceHeight, faceCornerRadius] = geometry.face;
  const { polar: polar, arc } = widePolar(pivotHorizontal, pivotVertical, geometry.turn, geometry.gain);
  const colourOf = (cosine: number) => (cosine < 0 ? VU_RED : WHITE);

  // The engraving about the pivot, radius R, then scaled by the geometry's scale as the VU and PPM meters.
  let engraving = arc(law(-span), law(span), SCALE_RADIUS, 3.8, WHITE);
  if (cosineScale === 'full') engraving += arc(law(-180), law(-90), SCALE_RADIUS + 4, 10, VU_RED) + arc(law(90), law(180), SCALE_RADIUS + 4, 10, VU_RED);
  for (const side of [-1, 1]) {
    for (const cosine of major) {
      if (cosine === 1 && side > 0) continue;
      const angle = law(side * degreesOf(cosine));
      const [figureHorizontal, figureVertical] = polar(angle, SCALE_RADIUS + 50);
      engraving += tickLine(polar, angle, SCALE_RADIUS, SCALE_RADIUS + 26, colourOf(cosine), '4.4')
        + `<text x="${figureHorizontal.toFixed(1)}" y="${(figureVertical + 10).toFixed(1)}" font-size="34" font-weight="700" text-anchor="middle" fill="${colourOf(cosine)}">${label(cosine)}</text>`;
    }
    for (const cosine of minor) engraving += tickLine(polar, law(side * degreesOf(cosine)), SCALE_RADIUS, SCALE_RADIUS + 14, colourOf(cosine), '2.4');
  }
  const [leadHorizontal, leadVertical] = polar(law(-span * 0.27), SCALE_RADIUS - 50), [lagHorizontal, lagVertical] = polar(law(span * 0.27), SCALE_RADIUS - 50);
  engraving += `<text x="${leadHorizontal.toFixed(1)}" y="${(leadVertical + 8).toFixed(1)}" font-size="24" font-weight="800" letter-spacing="2" text-anchor="middle" fill="${WHITE}">LEAD</text>
    <text x="${lagHorizontal.toFixed(1)}" y="${(lagVertical + 8).toFixed(1)}" font-size="24" font-weight="800" letter-spacing="2" text-anchor="middle" fill="${WHITE}">LAG</text>`;

  const [faceHorizontal, faceVertical] = faceCentre(geometry);
  const clip = variant.housing === 'round' ? `<circle cx="${faceHorizontal}" cy="${faceVertical}" r="${(faceWidth / 2).toFixed(1)}"/>`
    : `<rect x="${faceLeft.toFixed(1)}" y="${faceTop.toFixed(1)}" width="${faceWidth.toFixed(1)}" height="${faceHeight.toFixed(1)}" rx="${faceCornerRadius}"/>`;
  const needleLength = SCALE_RADIUS + 22, tip = needleLength * 0.13;
  const needle = `<polygon points="-4.6,0 4.6,0 1.2,${-(needleLength - tip)} 0.8,${-needleLength} -0.8,${-needleLength} -1.2,${-(needleLength - tip)}" fill="#f4f7ff"/>
      <line x1="0" y1="0" x2="0" y2="${-(needleLength - tip)}" stroke="#9fb6e6" stroke-width="1.2"/>`;
  const rest = law(-span) * geometry.gain;

  return `<g id="xtm_cosphi" class="mxl-cosphi mxl-${variant.name}" data-turn="${geometry.turn}" data-gain="${geometry.gain}" data-scale="${cosineScale}">
    <title>PHASE: COS φ, the stereo correlation. 1 in phase at the middle; LEAD left, LAG right; -1 out of phase at the ends</title>
    <clipPath id="xmc${ID}">${clip}</clipPath>
    ${centreHousingBack(ID, geometry, isPowered, 'PHASE', true)}
    <g class="xt-scale" transform="translate(${pivotHorizontal.toFixed(1)} ${pivotVertical.toFixed(1)}) scale(${geometry.k.toFixed(4)}) translate(${(-pivotHorizontal).toFixed(1)} ${(-pivotVertical).toFixed(1)})">${engraving}</g>
    <g clip-path="url(#xmc${ID})" pointer-events="none"><g transform="translate(${pivotHorizontal.toFixed(1)} ${pivotVertical.toFixed(1)}) scale(${geometry.k.toFixed(4)}) rotate(${geometry.turn})">
      <g id="xtm_cosphi_needle" transform="rotate(${rest.toFixed(2)})">${needle}</g>
    </g></g>
    <g pointer-events="none">${centreHousingFront(ID, geometry)}</g>
  </g>`;
}

/**
 * Turns the COS φ needle for a correlation and a side: φ = side · acos(correlation), with the damping of a movement. It is at
 * rest (the LEAD end) when the power is off or nothing plays. It writes the angle only when it moved.
 * Why: the view's frame loop calls it.
 */
export class MxlPhaseNeedle {
  #value = -180;
  #last = 999;
  #element: SVGElement | null = null;
  #gain = 1;
  #law = lawOf('full');

  /** Finds the needle (again after a rebuild) and moves it one frame toward the target. */
  update(root: ParentNode, correlation: number | undefined, side: number, on: boolean): void {
    if (!this.#element?.isConnected) {
      this.#element = root.querySelector<SVGElement>('#xtm_cosphi_needle');
      const group = root.querySelector('#xtm_cosphi');
      this.#gain = Number(group?.getAttribute('data-gain')) || 1;
      this.#law = lawOf(group?.getAttribute('data-scale') === 'pf' ? 'pf' : 'full');
      this.#last = 999;
      if (!this.#element) return;
    }
    const target = on && correlation !== undefined && Number.isFinite(correlation) ? (side < 0 ? -1 : 1) * degreesOf(Math.max(-1, Math.min(1, correlation))) : -180;
    this.#value += (target - this.#value) * 0.2;
    const angle = this.#law(this.#value) * this.#gain;
    if (Math.abs(angle - this.#last) < 0.05) return;
    this.#last = angle;
    this.#element.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
  }
}
