/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The phase meter of the MXL centre unit: a COS φ panel meter (user, 2026-12-04: "the phase meter in the middle …
 * centred", from a contact sheet of power-factor meters). A stereo correlation is cos φ, so the dial reads it directly:
 * 1 (in phase) at the middle of the sweep, LEAD to the left, LAG to the right, out to −1 at the two ends (red, out of
 * phase). The side comes from phaseSideBlock (web/dsp/phase-side.ts).
 *
 * It has the same housing as the MXL VU and PPM meters (mxl-variants.ts) and changes with them on a logo click, but it
 * is always centred (user, 2026-12-04: "phase should be centered"): where they have a quadrant (the pivot in a corner),
 * it has the DIN square of the same size, with its pivot in the middle and 1 at the top. The caption is PHASE (user,
 * 2026-12-05). It has the size of the VU and PPM meters, at the left of the centre unit, next to the Lissajous meter
 * (mxl-lissajous.ts); the VFD, knobs and keys are at the right (shell/center-console.ts).
 * Why: the MXL theme shows the phase as a power-factor meter. Used by: the XTM's src/views/xtm/shell/center-console.ts
 * (renderMxlPhaseMeter), src/views/xtm-view.ts (MxlPhaseNeedle) and mxl-lissajous.ts (centred).
 */
import { R } from '../../src/views/xtm/layout/wbs-layout';
import { tickLine } from '../../src/views/xtm/lib/svg';
import { VU_RED } from '../../src/meters/vu-scale';
import { mxlSquareGeom, MXL_FULL, widePolar, centreHousingBack, centreHousingFront, faceCentre } from '../../src/views/xtm/meter/mxl-square';
import { mxlVariant, MXL_VARIANTS, mxlCosScale, type MxlVariant, type MxlCosScale } from '../../src/views/xtm/meter/mxl-variants';

/** The position: the left of the centre unit, next to the Lissajous meter, as big as the VU and PPM meters (user, 2026-12-05: "phase the same height and width as the others"). */
export const MXL_PHASE = { cx: 1192, cy: 210, side: MXL_FULL } as const;
/** The clip-path id number of this meter. */
const ID = 9;
/** The ink of the MXL face. */
const WHITE = '#ffffff';
/** The widest φ of each range (a click on the caption changes it): full ±180° (cos −1), the power factor ±60° of the contact sheet (cos .5, user 2026-12-04: "some scale options"). */
const SPAN: Record<MxlCosScale, number> = { full: 180, pf: 60 };
/** Gives a function that maps φ (degrees, LEAD − … + LAG) onto the ±45° law that the housing widens, stopped at the ends of the range. */
const lawOf = (sc: MxlCosScale) => (phi: number) => (Math.max(-SPAN[sc], Math.min(SPAN[sc], phi)) * 45) / SPAN[sc];

/** The cos φ marks of each range: the major marks with labels, and the minor marks between them. */
const MARKS: Record<MxlCosScale, { major: number[]; minor: number[] }> = {
  full: { major: [1, 0.9, 0.7, 0.5, 0, -0.5, -1], minor: [0.95, 0.8, 0.6, 0.4, 0.3, 0.2, 0.1, -0.1, -0.2, -0.3, -0.4, -0.6, -0.7, -0.8, -0.9] },
  pf: { major: [1, 0.9, 0.8, 0.7, 0.6, 0.5], minor: [0.98, 0.95, 0.85, 0.75, 0.65, 0.55] },
};
/** Gives φ in degrees for a cos φ. */
const deg = (c: number) => (Math.acos(c) * 180) / Math.PI;
/** Gives the label of a cos φ mark (1, 0, −1, .9, −.5 …). */
const label = (c: number) => (c === 1 ? '1' : c === 0 ? '0' : c === -1 ? '−1' : `${c < 0 ? '−' : ''}.${Math.round(Math.abs(c) * 10)}`);

/** Gives the housing of the phase meter: the selected one, but a quadrant becomes the centred DIN square and a bend the round dial. Why: the phase meter is always centred. */
export function centred(v: MxlVariant): MxlVariant {
  // A quadrant: the DIN square. A bend (round, corner pivot): the round dial of its size.
  if (v.housing === 'quad') return MXL_VARIANTS.find((d) => d.housing === 'din')!;
  if (v.housing === 'bend') return MXL_VARIANTS.find((d) => d.housing === 'round' && d.size <= v.size) ?? MXL_VARIANTS[0]!;
  return v;
}

/** Gives the SVG of the COS φ meter (housing, scale, needle at rest). Why: the centre unit of the MXL theme. */
export function renderMxlPhaseMeter(isPowered: boolean): string {
  const v = centred(mxlVariant());
  const sc = mxlCosScale();
  const law = lawOf(sc);
  const S = SPAN[sc];
  const { major, minor } = MARKS[sc];
  const g = mxlSquareGeom(MXL_PHASE.cx, MXL_PHASE.cy, v, MXL_PHASE.side);
  const [qx, qy] = g.pivot;
  const [fx, fy, fw, fh, fr] = g.face;
  const { P, arc } = widePolar(qx, qy, g.turn, g.gain);
  const col = (c: number) => (c < 0 ? VU_RED : WHITE);

  // The engraving about the pivot, radius R, then scaled by k as the VU and PPM meters.
  let e = arc(law(-S), law(S), R, 3.8, WHITE);
  if (sc === 'full') e += arc(law(-180), law(-90), R + 4, 10, VU_RED) + arc(law(90), law(180), R + 4, 10, VU_RED);
  for (const side of [-1, 1]) {
    for (const c of major) {
      if (c === 1 && side > 0) continue;
      const a = law(side * deg(c));
      const [tx, ty] = P(a, R + 50);
      e += tickLine(P, a, R, R + 26, col(c), '4.4')
        + `<text x="${tx.toFixed(1)}" y="${(ty + 10).toFixed(1)}" font-size="34" font-weight="700" text-anchor="middle" fill="${col(c)}">${label(c)}</text>`;
    }
    for (const c of minor) e += tickLine(P, law(side * deg(c)), R, R + 14, col(c), '2.4');
  }
  const [lx, ly] = P(law(-S * 0.27), R - 50), [gx, gy] = P(law(S * 0.27), R - 50);
  e += `<text x="${lx.toFixed(1)}" y="${(ly + 8).toFixed(1)}" font-size="24" font-weight="800" letter-spacing="2" text-anchor="middle" fill="${WHITE}">LEAD</text>
    <text x="${gx.toFixed(1)}" y="${(gy + 8).toFixed(1)}" font-size="24" font-weight="800" letter-spacing="2" text-anchor="middle" fill="${WHITE}">LAG</text>`;

  const [mx, my] = faceCentre(g);
  const clip = v.housing === 'round' ? `<circle cx="${mx}" cy="${my}" r="${(fw / 2).toFixed(1)}"/>`
    : `<rect x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" rx="${fr}"/>`;
  const len = R + 22, tip = len * 0.13;
  const needle = `<polygon points="-4.6,0 4.6,0 1.2,${-(len - tip)} 0.8,${-len} -0.8,${-len} -1.2,${-(len - tip)}" fill="#f4f7ff"/>
      <line x1="0" y1="0" x2="0" y2="${-(len - tip)}" stroke="#9fb6e6" stroke-width="1.2"/>`;
  const rest = law(-S) * g.gain;

  return `<g id="xtm_cosphi" class="mxl-cosphi mxl-${v.name}" data-turn="${g.turn}" data-gain="${g.gain}" data-scale="${sc}">
    <title>PHASE: COS φ, the stereo correlation. 1 in phase at the middle; LEAD left, LAG right; -1 out of phase at the ends</title>
    <clipPath id="xmc${ID}">${clip}</clipPath>
    ${centreHousingBack(ID, g, isPowered, 'PHASE', true)}
    <g class="xt-scale" transform="translate(${qx.toFixed(1)} ${qy.toFixed(1)}) scale(${g.k.toFixed(4)}) translate(${(-qx).toFixed(1)} ${(-qy).toFixed(1)})">${e}</g>
    <g clip-path="url(#xmc${ID})" pointer-events="none"><g transform="translate(${qx.toFixed(1)} ${qy.toFixed(1)}) scale(${g.k.toFixed(4)}) rotate(${g.turn})">
      <g id="xtm_cosphi_needle" transform="rotate(${rest.toFixed(2)})">${needle}</g>
    </g></g>
    <g pointer-events="none">${centreHousingFront(ID, g)}</g>
  </g>`;
}

/**
 * Turns the COS φ needle for a correlation and a side: φ = side · acos(corr), with the damping of a movement. It is at
 * rest (the LEAD end) when the power is off or nothing plays. It writes the angle only when it moved.
 * Why: the view's frame loop calls it.
 */
export class MxlPhaseNeedle {
  private val = -180;
  private last = 999;
  private el: SVGElement | null = null;
  private gain = 1;
  private law = lawOf('full');

  /** Finds the needle (again after a rebuild) and moves it one frame toward the target. */
  update(root: ParentNode, corr: number | undefined, side: number, on: boolean): void {
    if (!this.el?.isConnected) {
      this.el = root.querySelector<SVGElement>('#xtm_cosphi_needle');
      const grp = root.querySelector('#xtm_cosphi');
      this.gain = Number(grp?.getAttribute('data-gain')) || 1;
      this.law = lawOf(grp?.getAttribute('data-scale') === 'pf' ? 'pf' : 'full');
      this.last = 999;
      if (!this.el) return;
    }
    const target = on && corr !== undefined && Number.isFinite(corr) ? (side < 0 ? -1 : 1) * deg(Math.max(-1, Math.min(1, corr))) : -180;
    this.val += (target - this.val) * 0.2;
    const ang = this.law(this.val) * this.gain;
    if (Math.abs(ang - this.last) < 0.05) return;
    this.last = ang;
    this.el.setAttribute('transform', `rotate(${ang.toFixed(2)})`);
  }
}
