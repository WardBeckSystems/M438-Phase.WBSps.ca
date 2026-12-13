/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The second square meter of the MXL centre unit: a Lissajous phase meter (user, 2026-12-05: "add a lissajous phase
 * meter", after LikeDotAudio/APK.softapp.TEST.AUDIO.Goniometer's drawGonio). The X-Y trace of L against R, turned 45°:
 * mono is vertical on the M axis, L alone leans to the L diagonal (top left), R alone to the R diagonal, wide stereo
 * fills the circle, and out of phase lies along the S axis.
 *
 * It has the housing of the PHASE meter (centred in mxl-phase.ts: the DIN square, or the round dial of its size), the
 * full height of the unit, in its middle; PHASE is at its left, the VFD, knobs and keys at its right
 * (shell/center-console.ts). The trace is the engine's lissajousBlock points (web/dsp/lissajous-points.ts). A slow gain
 * keeps its size steady (the loudest point at 0.8 of the circle, max. approx. +40 dB). Its last frames stay on the
 * glass, dimmer in each frame, as the phosphor of a scope.
 * Why: the MXL theme shows the stereo image. Used by: the XTM's src/views/xtm/shell/center-console.ts and
 * src/views/xtm-view.ts.
 */
import { mxlSquareGeom, MXL_FULL, centreHousingBack, centreHousingFront, faceCentre } from '../../src/views/xtm/meter/mxl-square';
import { mxlVariant } from '../../src/views/xtm/meter/mxl-variants';
import { centred } from './mxl-phase';

/** The position: the middle of the centre unit, a square of the unit's full height (user, 2026-12-05: "lisajouse goes center square 2RU tall"). */
export const MXL_XY = { cx: 1600, cy: 210, side: MXL_FULL } as const;
/** The clip-path id number of this meter. */
const ID = 10;
/** The ink of the MXL face. */
const WHITE = '#ffffff';
/** The opacity of each phosphor frame, the newest first. */
const FADE = [0.95, 0.5, 0.26, 0.12];
/** The radius of the circle, as a fraction of the housing side: 1.5 × 0.26, out under the bezel (user, 2026-12-05: "1.5 the graph … it can go under the bezel too"). */
const RING = 0.39;
/** The height of the circle's centre above the middle of the face, as a fraction of the housing side. */
const LIFT = 0.05;
/** The position of the L M R S labels: near the edge of the circle, on their axes, faint (user, 2026-12-05: "closer to edge of circle and ghosts"). */
const E = 0.86;

/** Gives the SVG of the Lissajous meter: the housing, the graticule and the empty trace paths. */
export function renderMxlLissajous(isPowered: boolean): string {
  const v = centred(mxlVariant());
  const g = mxlSquareGeom(MXL_XY.cx, MXL_XY.cy, v, MXL_XY.side);
  const [mx, my] = faceCentre(g);
  const [fx, fy, fw, fh, fr] = g.face;
  const r = RING * g.side, cx = mx, cy = my - LIFT * g.side;
  const d = r * Math.SQRT1_2, fs = (r * 0.2).toFixed(1);
  const t = (x: number, y: number, s: string) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${WHITE}" opacity="0.3">${s}</text>`;
  const clip = v.housing === 'round' ? `<circle cx="${mx}" cy="${my}" r="${(fw / 2).toFixed(1)}"/>`
    : `<rect x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" rx="${fr}"/>`;
  const grat = `<g fill="none" stroke="${WHITE}" stroke-width="0.8" opacity="0.45">
      <circle cx="${cx}" cy="${cy}" r="${r}"/>
      <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}"/><line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}"/>
      <line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}" stroke-dasharray="2 2"/><line x1="${cx + d}" y1="${cy - d}" x2="${cx - d}" y2="${cy + d}" stroke-dasharray="2 2"/>
    </g>
    ${t(cx, Math.max(cy - r * E, fy + +fs * 0.75), 'M')}${t(cx - d * E, cy - d * E, 'L')}${t(cx + d * E, cy - d * E, 'R')}${t(cx + r * E, cy, 'S')}`;
  const traces = FADE.map((o) => `<path d="" fill="none" stroke="${WHITE}" stroke-width="1.7" stroke-linecap="round" opacity="${o}"/>`).join('');

  return `<g id="xtm_lissajous" class="mxl-lissajous mxl-${v.name}" data-cx="${cx.toFixed(2)}" data-cy="${cy.toFixed(2)}" data-r="${r.toFixed(2)}">
    <title>Lissajous phase: L against R, turned 45 deg. Mono stands up M, L or R alone lean to their diagonal, out of phase lies along S</title>
    <clipPath id="xmc${ID}">${clip}</clipPath>
    ${centreHousingBack(ID, g, isPowered, 'LISSAJOUS', false)}
    <g clip-path="url(#xmc${ID})" pointer-events="none">${grat}</g>
    <g id="xtm_lissajous_trace" clip-path="url(#xmc${ID})" pointer-events="none" style="filter: drop-shadow(0 0 1.5px rgba(255,255,255,0.8))">${traces}</g>
    <g pointer-events="none">${centreHousingFront(ID, g, false)}</g>
  </g>`;
}

/**
 * Draws the trace of each frame into the newest path and moves the older traces down (the phosphor). A slow gain keeps
 * the size of the trace steady. Silent or off: the spot stays in the middle and the glow fades out.
 * Why: the view's frame loop calls it.
 */
export class MxlLissajous {
  private paths: SVGPathElement[] = [];
  private cx = 0;
  private cy = 0;
  private r = 1;
  private gain = 1;
  private ds: string[] = FADE.map(() => '');
  /** The d last written to each path. */
  private shown: (string | null)[] = [];

  /** Finds the trace paths (again after a rebuild) and draws one frame of xy points. */
  update(root: ParentNode, xy: Float32Array | undefined, on: boolean): void {
    if (!this.paths[0]?.isConnected) {
      const grp = root.querySelector('#xtm_lissajous');
      if (!grp) { this.paths = []; return; }
      this.paths = [...grp.querySelectorAll<SVGPathElement>('#xtm_lissajous_trace path')];
      this.cx = Number(grp.getAttribute('data-cx'));
      this.cy = Number(grp.getAttribute('data-cy'));
      this.r = Number(grp.getAttribute('data-r')) || 1;
      this.ds = FADE.map(() => '');
      this.shown = this.paths.map(() => null);
    }
    let d = '';
    if (on && xy && xy.length >= 4) {
      let peak = 0;
      for (let i = 0; i < xy.length; i++) peak = Math.max(peak, Math.abs(xy[i]!));
      // The gain: down immediately (no overshoot past the ring), up again slowly; max. approx. +40 dB.
      const want = 0.8 / Math.max(peak * Math.SQRT2, 0.01);
      this.gain = want < this.gain ? want : this.gain + (want - this.gain) * 0.05;
      const k = (this.r * this.gain) / Math.SQRT2;
      for (let i = 0; i < xy.length; i += 2) {
        const l = xy[i]!, rr = xy[i + 1]!;
        d += `M${(this.cx + (rr - l) * k).toFixed(1)} ${(this.cy - (l + rr) * k).toFixed(1)}h.1`;
      }
    }
    this.ds.pop();
    this.ds.unshift(d);
    // Only the traces that changed: a quiet trace written each frame made the whole meter panel paint again
    // (XTM.WBSps.ca#112: 4 writes a frame of the same empty path in the MXL theme with nothing playing).
    for (let i = 0; i < this.paths.length; i++) {
      const v = this.ds[i] ?? '';
      if (this.shown[i] !== v) { this.shown[i] = v; this.paths[i]!.setAttribute('d', v); }
    }
  }
}
