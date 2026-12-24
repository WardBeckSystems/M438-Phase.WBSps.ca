/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The second square meter of the MXL centre unit: a Lissajous phase meter (user, 2026-12-05: "add a lissajous phase
 * meter", after LikeDotAudio/APK.softapp.TEST.AUDIO.Goniometer's drawGonio). The X-Y trace of left against right, turned
 * 45°: mono is vertical on the mid axis (M), left alone leans to the left diagonal (top left), right alone to the right
 * diagonal, wide stereo fills the circle, and out of phase lies along the side axis (S).
 *
 * It has the housing of the PHASE meter (centred in mxl-phase.ts: the DIN square, or the round dial of its size), the
 * full height of the unit, in its middle; PHASE is at its left, the VFD (Vacuum Fluorescent Display), knobs and keys at
 * its right (shell/center-console.ts). The trace is the engine's lissajousBlock points (web/dsp/lissajous-points.ts). A
 * slow gain keeps its size steady (the loudest point at 0.8 of the circle, at most about +40 decibels). Its last frames
 * stay on the glass, dimmer in each frame, as the phosphor of a scope.
 * Why: the MXL (Media eXchange Layer) theme shows the stereo image. Used by: the XTM (Ward-Beck XTM console)
 * src/views/xtm/shell/center-console.ts and
 * src/views/xtm-view.ts.
 */
import { mxlSquareGeometry, MXL_FULL, centreHousingBack, centreHousingFront, faceCentre } from '../../src/views/xtm/meter/mxl-square';
import { mxlVariant } from '../../src/views/xtm/meter/mxl-variants';
import { centred } from './mxl-phase';

/** The position: the middle of the centre unit, a square of the unit's full height (user, 2026-12-05: "lisajouse goes center square 2RU tall"). */
const MXL_LISSAJOUS = { cx: 1600, cy: 210, side: MXL_FULL } as const;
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
/** The position of the `L M R S` labels: near the edge of the circle, on their axes, faint (user, 2026-12-05: "closer to edge of circle and ghosts"). */
const LABEL_REACH = 0.86;

/** Gives the SVG (Scalable Vector Graphics) of the Lissajous meter: the housing, the graticule and the empty trace paths. */
export function renderMxlLissajous(isPowered: boolean): string {
  const variant = centred(mxlVariant());
  const geometry = mxlSquareGeometry(MXL_LISSAJOUS.cx, MXL_LISSAJOUS.cy, variant, MXL_LISSAJOUS.side);
  const [faceHorizontal, faceVertical] = faceCentre(geometry);
  const [faceLeft, faceTop, faceWidth, faceHeight, faceCornerRadius] = geometry.face;
  const radius = RING * geometry.side, centreHorizontal = faceHorizontal, centreVertical = faceVertical - LIFT * geometry.side;
  const diagonal = radius * Math.SQRT1_2, fontSize = (radius * 0.2).toFixed(1);
  const axisLabel = (horizontal: number, vertical: number, text: string) => `<text x="${horizontal.toFixed(1)}" y="${vertical.toFixed(1)}" font-size="${fontSize}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${WHITE}" opacity="0.3">${text}</text>`;
  const clip = variant.housing === 'round' ? `<circle cx="${faceHorizontal}" cy="${faceVertical}" r="${(faceWidth / 2).toFixed(1)}"/>`
    : `<rect x="${faceLeft.toFixed(1)}" y="${faceTop.toFixed(1)}" width="${faceWidth.toFixed(1)}" height="${faceHeight.toFixed(1)}" rx="${faceCornerRadius}"/>`;
  const graticule = `<g fill="none" stroke="${WHITE}" stroke-width="0.8" opacity="0.45">
      <circle cx="${centreHorizontal}" cy="${centreVertical}" r="${radius}"/>
      <line x1="${centreHorizontal}" y1="${centreVertical - radius}" x2="${centreHorizontal}" y2="${centreVertical + radius}"/><line x1="${centreHorizontal - radius}" y1="${centreVertical}" x2="${centreHorizontal + radius}" y2="${centreVertical}"/>
      <line x1="${centreHorizontal - diagonal}" y1="${centreVertical - diagonal}" x2="${centreHorizontal + diagonal}" y2="${centreVertical + diagonal}" stroke-dasharray="2 2"/><line x1="${centreHorizontal + diagonal}" y1="${centreVertical - diagonal}" x2="${centreHorizontal - diagonal}" y2="${centreVertical + diagonal}" stroke-dasharray="2 2"/>
    </g>
    ${axisLabel(centreHorizontal, Math.max(centreVertical - radius * LABEL_REACH, faceTop + +fontSize * 0.75), 'M')}${axisLabel(centreHorizontal - diagonal * LABEL_REACH, centreVertical - diagonal * LABEL_REACH, 'L')}${axisLabel(centreHorizontal + diagonal * LABEL_REACH, centreVertical - diagonal * LABEL_REACH, 'R')}${axisLabel(centreHorizontal + radius * LABEL_REACH, centreVertical, 'S')}`;
  const traces = FADE.map((opacity) => `<path d="" fill="none" stroke="${WHITE}" stroke-width="1.7" stroke-linecap="round" opacity="${opacity}"/>`).join('');

  return `<g id="xtm_lissajous" class="mxl-lissajous mxl-${variant.name}" data-cx="${centreHorizontal.toFixed(2)}" data-cy="${centreVertical.toFixed(2)}" data-r="${radius.toFixed(2)}">
    <title>Lissajous phase: L against R, turned 45 deg. Mono stands up M, L or R alone lean to their diagonal, out of phase lies along S</title>
    <clipPath id="xmc${ID}">${clip}</clipPath>
    ${centreHousingBack(ID, geometry, isPowered, 'LISSAJOUS', false)}
    <g clip-path="url(#xmc${ID})" pointer-events="none">${graticule}</g>
    <g id="xtm_lissajous_trace" clip-path="url(#xmc${ID})" pointer-events="none" style="filter: drop-shadow(0 0 1.5px rgba(255,255,255,0.8))">${traces}</g>
    <g pointer-events="none">${centreHousingFront(ID, geometry, false)}</g>
  </g>`;
}

/**
 * Draws the trace of each frame into the newest path and moves the older traces down (the phosphor). A slow gain keeps
 * the size of the trace steady. Silent or off: the spot stays in the middle and the glow fades out.
 * Why: the view's frame loop calls it.
 */
export class MxlLissajous {
  #paths: SVGPathElement[] = [];
  #centreHorizontal = 0;
  #centreVertical = 0;
  #radius = 1;
  #gain = 1;
  #traceData: string[] = FADE.map(() => '');
  /** The path data last written to each path. */
  #shown: (string | null)[] = [];

  /** Finds the trace paths (again after a rebuild) and draws one frame of interleaved left, right points. */
  update(root: ParentNode, points: Float32Array | undefined, on: boolean): void {
    if (!this.#paths[0]?.isConnected) {
      const group = root.querySelector('#xtm_lissajous');
      if (!group) { this.#paths = []; return; }
      this.#paths = [...group.querySelectorAll<SVGPathElement>('#xtm_lissajous_trace path')];
      this.#centreHorizontal = Number(group.getAttribute('data-cx'));
      this.#centreVertical = Number(group.getAttribute('data-cy'));
      this.#radius = Number(group.getAttribute('data-r')) || 1;
      this.#traceData = FADE.map(() => '');
      this.#shown = this.#paths.map(() => null);
    }
    let pathData = '';
    if (on && points && points.length >= 4) {
      let peak = 0;
      for (let pointIndex = 0; pointIndex < points.length; pointIndex++) peak = Math.max(peak, Math.abs(points[pointIndex]!));
      // The gain: down immediately (no overshoot past the ring), up again slowly; at most about +40 decibels.
      const wanted = 0.8 / Math.max(peak * Math.SQRT2, 0.01);
      this.#gain = wanted < this.#gain ? wanted : this.#gain + (wanted - this.#gain) * 0.05;
      const scale = (this.#radius * this.#gain) / Math.SQRT2;
      for (let pointIndex = 0; pointIndex < points.length; pointIndex += 2) {
        const left = points[pointIndex]!, right = points[pointIndex + 1]!;
        pathData += `M${(this.#centreHorizontal + (right - left) * scale).toFixed(1)} ${(this.#centreVertical - (left + right) * scale).toFixed(1)}h.1`;
      }
    }
    this.#traceData.pop();
    this.#traceData.unshift(pathData);
    // Only the traces that changed: a quiet trace written each frame made the whole meter panel paint again
    // (XTM.WBSps.ca#112: 4 writes a frame of the same empty path in the MXL theme with nothing playing).
    for (let traceIndex = 0; traceIndex < this.#paths.length; traceIndex++) {
      const trace = this.#traceData[traceIndex] ?? '';
      if (this.#shown[traceIndex] !== trace) { this.#shown[traceIndex] = trace; this.#paths[traceIndex]!.setAttribute('d', trace); }
    }
  }
}
