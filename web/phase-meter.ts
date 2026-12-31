/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The phase correlation meter: the console's own VU (Volume Unit) meter (bezel, glass, lit face, housing, needle: those of the theme
 * and the meter style) with its scale printed again −1 … 0 … +1.
 *
 * Why: it is a copy of the live meter, so it follows each theme, lamp and movement. It is built again when the console
 * builds its meter again. Used by: the XTM (Ward-Beck XTM console) src/views/data-stream-view.ts. It gets the VU red and the meter art
 * through the XTM shells src/meters/vu-scale.ts and src/meters/meter-art.ts.
 */
import type { MeterArt } from '../../src/meters/meter-art';
import { makePolar, makeArc, tickLine } from '../../src/views/xtm/lib/svg';
import { SCALE_RADIUS } from '../../src/views/xtm/layout/wbs-layout';
import { VU_RED } from '../../src/meters/vu-scale';
import { PHASE_REST, phaseNeedleAt } from './dsp/phase-reading';
import { isShown } from '../../src/modules/visible-loop';

/** The SVG (Scalable Vector Graphics) namespace. */
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/** Gives the SVG of the −1 … +1 scale in the face's own ink: red where the two sides cancel (below 0), ink from 0 to mono. */
function phaseScale(pivotHorizontal: number, pivotVertical: number, span: number, ink: string, turn = 0): string {
  const polar = makePolar(pivotHorizontal, pivotVertical, turn);
  const arc = makeArc(polar);
  const angleOf = (correlation: number) => correlation * span;
  const colourOf = (correlation: number) => (correlation < 0 ? VU_RED : ink);
  let scale = arc(angleOf(0), angleOf(1), SCALE_RADIUS, 3.8, ink) + arc(angleOf(-1), angleOf(0), SCALE_RADIUS + 3, 10, VU_RED);
  for (let tenth = -10; tenth <= 10; tenth++) {
    const correlation = tenth / 10;
    if (tenth % 5 === 0) {
      const [figureHorizontal, figureVertical] = polar(angleOf(correlation), SCALE_RADIUS + 46);
      const label = correlation === 0 ? '0' : `${correlation > 0 ? '+' : '−'}${Math.abs(correlation) === 1 ? '1' : '.5'}`;
      scale += tickLine(polar, angleOf(correlation), SCALE_RADIUS, SCALE_RADIUS + 24, colourOf(correlation), '4.2')
        + `<text x="${figureHorizontal.toFixed(1)}" y="${(figureVertical + 8).toFixed(1)}" font-size="26" font-weight="700" text-anchor="middle" fill="${colourOf(correlation)}">${label}</text>`;
    } else scale += tickLine(polar, angleOf(correlation), SCALE_RADIUS, SCALE_RADIUS + 13, colourOf(correlation), '2.6');
  }
  // The meaning of the two ends, inside the arc, as the VU's percentage scale.
  const [outHorizontal, outVertical] = polar(angleOf(-0.82), SCALE_RADIUS - 30), [monoHorizontal, monoVertical] = polar(angleOf(0.82), SCALE_RADIUS - 30), [captionHorizontal, captionVertical] = polar(0, SCALE_RADIUS - 52);
  scale += `<text x="${outHorizontal.toFixed(1)}" y="${(outVertical + 6).toFixed(1)}" font-size="16" font-weight="800" text-anchor="middle" fill="${VU_RED}">OUT</text>
    <text x="${monoHorizontal.toFixed(1)}" y="${(monoVertical + 6).toFixed(1)}" font-size="16" font-weight="800" text-anchor="middle" fill="${ink}">MONO</text>
    <text x="${captionHorizontal.toFixed(1)}" y="${captionVertical.toFixed(1)}" font-size="20" font-weight="800" text-anchor="middle" letter-spacing="5" fill="${ink}">PHASE</text>`;
  return scale;
}

/** One phase correlation meter. Why: the data-stream view shows one for each stereo flow. */
export class PhaseMeter {
  /** The meter's element (the name `el` stays: src/views/data-stream-view.ts appends it). */
  readonly element: HTMLElement;
  #svg: SVGSVGElement;
  #source: Element | null = null;
  #needle: SVGGElement | null = null;
  #span = 45;
  #value = PHASE_REST;

  /** Makes the element and its SVG. `art` gives the console's meter now. */
  constructor(private art: () => MeterArt | null) {
    this.element = document.createElement('div');
    this.element.className = 'wbs-mod-meter rc-phase-meter';
    this.#svg = document.createElementNS(SVG_NAMESPACE, 'svg');
    this.#svg.setAttribute('role', 'img');
    this.#svg.setAttribute('aria-label', 'Phase correlation: −1 out of phase … +1 mono');
    this.#svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.element.appendChild(this.#svg);
  }

  /** Copies the console's meter again after it was built again (theme, lamp, movement). */
  private sync(): void {
    // APK.audio draws no console meters (user, 2026-12-06: no bezel on the background, the scale white on it): only
    // the scale and the needle, white, on the module's own face.
    if (document.body.classList.contains('theme-apk')) { this.bare(); return; }
    this.#isBare = false;
    const art = this.art();
    const source = art ? document.getElementById(art.href) : null;
    if (!art || !source || source === this.#source) return;
    this.#source = source;
    const [pivotHorizontal, pivotVertical] = art.pivot;
    const meter = source.cloneNode(true) as Element;
    const scale = meter.querySelector('.xt-scale');
    const ink = scale?.getAttribute('data-ink') || '#141008';
    // An MXL (Media eXchange Layer) round or DIN (Deutsches Institut für Normung) housing has a wider sweep than the ±45° law (data-gain).
    this.#span = (/meter-style-(fisam|sifam)\b/.test(source.getAttribute('class') ?? '') ? 50 : 45) * (Number(source.getAttribute('data-gain')) || 1);
    if (scale) {
      // A turned movement (the MXL square meter) prints about its corner pivot, in the scale's own frame.
      const turn = Number(source.getAttribute('data-turn')) || 0;
      const group = document.createElementNS(SVG_NAMESPACE, 'g');
      group.innerHTML = phaseScale(pivotHorizontal, pivotVertical, this.#span, ink, turn);
      const transform = scale.getAttribute('transform');
      if (transform) group.setAttribute('transform', transform);
      scale.replaceWith(group);
    }
    meter.querySelectorAll('.xtm-phase-needle').forEach((phaseNeedle) => phaseNeedle.remove()); // The VU's own percentage needle.
    // The console's needle, in its place (under the glass and the bezel), turned by the correlation.
    const oldNeedle = meter.querySelector(`#${CSS.escape(art.needle)}`);
    this.#needle = document.createElementNS(SVG_NAMESPACE, 'g');
    // It turns about the needle group's own pivot (in the frame of a turned movement, not the dial's).
    const own = /rotate\(\s*[-\d.]+[ ,]+([-\d.]+)[ ,]+([-\d.]+)\s*\)/.exec(oldNeedle?.getAttribute('transform') ?? '');
    this.#needlePivot = own ? [Number(own[1]), Number(own[2])] : [pivotHorizontal, pivotVertical];
    if (oldNeedle) {
      this.#needle.innerHTML = oldNeedle.innerHTML;
      oldNeedle.replaceWith(this.#needle);
    }
    const housing = art.under ? document.getElementById(art.under)?.cloneNode(true) as Element | undefined : undefined;
    const root = document.createElementNS(SVG_NAMESPACE, 'g');
    if (housing) root.appendChild(housing);
    root.appendChild(meter);
    root.querySelectorAll('title').forEach((title) => title.remove());
    for (const element of [root, ...Array.from(root.querySelectorAll('*'))]) {
      element.removeAttribute('id'); // The clip paths and gradients then use the console's own (the same geometry).
      element.removeAttribute('data-btn');
      element.classList.remove('xtm-btn');
    }
    root.setAttribute('pointer-events', 'none');
    this.#svg.setAttribute('viewBox', art.box.join(' ')); // Cut just below the glass, as on the strips.
    this.#svg.replaceChildren(root);
    this.draw();
  }

  /** The pivot that the needle turns about. */
  #needlePivot: [number, number] = [0, 0];
  /** True while the meter is the bare form of the APK.audio theme. */
  #isBare = false;

  /** Draws the bare form: no housing, glass or bezel, only the −1 … +1 scale and a white needle on the module face. Why: the APK.audio theme. */
  private bare(): void {
    if (this.#isBare) return;
    this.#isBare = true;
    this.#source = null;
    this.#span = 45;
    const pivotHorizontal = 0, pivotVertical = 0, ink = '#ffffff';
    const root = document.createElementNS(SVG_NAMESPACE, 'g');
    root.innerHTML = phaseScale(pivotHorizontal, pivotVertical, this.#span, ink);
    this.#needle = document.createElementNS(SVG_NAMESPACE, 'g');
    this.#needle.innerHTML = `<line x1="0" y1="-60" x2="0" y2="${-(SCALE_RADIUS + 20)}" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    this.#needlePivot = [pivotHorizontal, pivotVertical];
    root.appendChild(this.#needle);
    root.setAttribute('pointer-events', 'none');
    const halfWidth = (SCALE_RADIUS + 70) * Math.sin((55 * Math.PI) / 180);
    this.#svg.setAttribute('viewBox', `${-halfWidth} ${-(SCALE_RADIUS + 80)} ${2 * halfWidth} ${(SCALE_RADIUS + 80) - 40}`);
    this.#svg.replaceChildren(root);
    this.draw();
  }

  /** Turns the needle to the current value. */
  private draw(): void {
    this.#needle?.setAttribute('transform', `rotate(${(this.#value * this.#span).toFixed(2)} ${this.#needlePivot[0]} ${this.#needlePivot[1]})`);
  }

  /** Moves the needle to a correlation −1 … +1, with the damping of a movement; null (no reading): to its rest, off the scale. Why: the view's frame loop. */
  set(correlation: number | null): void {
    // Off the screen: nothing (isShown comes from the observer; offsetParent caused a layout of the page in each frame).
    if (!isShown(this.element)) return;
    this.sync();
    this.#value += (phaseNeedleAt(correlation) - this.#value) * 0.2;
    this.draw();
  }
}
