/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CM-16 LISSAJOUS: the Lissajous phase meter as a module of its own, beside the M438 phase meter in ANALYZERS (user, 2026-12-30:
 * "lisajouls should be a module by itself"). Left against right, turned 45 degrees, as the meter of the MXL (Media
 * eXchange Layer) centre unit, on what the XTM (Ward-Beck XTM console) meters. It draws every sample of the newest block
 * on a canvas, one time for each display frame, so that the beam follows the programme closely.
 * Why a separate file: each module face has its own file. Used by: XTM src/views/data-stream-view.ts.
 */
import { audio } from '../../src/audio/audio-engine';
import { onShown, ShownFrames } from '../../src/modules/visible-loop';
import { lissajousTrace } from './dsp/lissajous-trace';
import './lissajous.css';

/** The radius of the ring, as a fraction of the shorter side of the glass. */
const RING = 0.44;
/** How much of the last frame stays in each new frame. Why: a short phosphor, so that the beam does not lag to the eye. */
const PERSISTENCE = 0.35;
/** The most samples held for one frame. Why: eight blocks of 1024, about 170 milliseconds. */
const MOST_HELD = 8192;

/** Makes the module, four units wide, for the rack that holds the phase meter. */
export function cm16Module(): HTMLElement {
  const section = document.createElement('section');
  section.className = 'wbs-mod rc-moved-mod cm16-mod';
  section.title = 'Lissajous phase: left against right, turned 45 degrees';
  section.innerHTML = `<div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>CM-16</span></div>
    <div class="wbs-mod-meter"><canvas class="cm16-glass" role="img" aria-label="Lissajous trace of left against right"></canvas></div>
    <div class="wbs-mod-does">LISSAJOUS</div>`;
  startCm16(section);
  return section;
}

/** Draws the ring, its two axes and the letters. */
function graticule(context: CanvasRenderingContext2D, centreHorizontal: number, centreVertical: number, radius: number): void {
  const diagonal = radius * Math.SQRT1_2;
  context.strokeStyle = context.fillStyle = 'rgba(255, 255, 255, 0.3)';
  context.lineWidth = 1;
  context.beginPath();
  context.arc(centreHorizontal, centreVertical, radius, 0, 2 * Math.PI);
  context.moveTo(centreHorizontal, centreVertical - radius); context.lineTo(centreHorizontal, centreVertical + radius);
  context.moveTo(centreHorizontal - radius, centreVertical); context.lineTo(centreHorizontal + radius, centreVertical);
  context.moveTo(centreHorizontal - diagonal, centreVertical - diagonal); context.lineTo(centreHorizontal + diagonal, centreVertical + diagonal);
  context.moveTo(centreHorizontal + diagonal, centreVertical - diagonal); context.lineTo(centreHorizontal - diagonal, centreVertical + diagonal);
  context.stroke();
  context.font = `800 ${Math.round(radius * 0.14)}px sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('M', centreHorizontal, centreVertical - radius * 0.86);
  context.fillText('L', centreHorizontal - diagonal * 0.86, centreVertical - diagonal * 0.86);
  context.fillText('R', centreHorizontal + diagonal * 0.86, centreVertical - diagonal * 0.86);
  context.fillText('S', centreHorizontal + radius * 0.86, centreVertical);
}

/** Connects the glass under `root`. It takes blocks and draws only while it is on the screen. */
function startCm16(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas.cm16-glass');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;
  /** Each sample since the last frame, left and right in turn. Why: a slow frame drops none of the figure. */
  const held = new Float32Array(2 * MOST_HELD);
  /** The count of values of `held` in use. */
  let filled = 0;
  const tap = (left: Float32Array, right: Float32Array): void => {
    if (filled + 2 * left.length > held.length) filled = 0; // no frame for a long time: the old samples are of no use
    for (let sampleIndex = 0; sampleIndex < left.length && filled < held.length; sampleIndex++) {
      held[filled++] = left[sampleIndex]!;
      held[filled++] = right[sampleIndex]!;
    }
  };
  const draw = (): void => {
    const scale = window.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * scale), height = Math.round(canvas.clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    context.fillStyle = `rgba(0, 0, 0, ${1 - PERSISTENCE})`;
    context.fillRect(0, 0, width, height);
    const centreHorizontal = width / 2, centreVertical = height / 2, radius = RING * Math.min(width, height);
    graticule(context, centreHorizontal, centreVertical, radius);
    if (!filled) return;
    const trace = lissajousTrace(held.subarray(0, filled), centreHorizontal, centreVertical, radius);
    filled = 0;
    context.lineWidth = 1.2 * scale;
    context.lineJoin = context.lineCap = 'round';
    context.strokeStyle = '#ffffff';
    context.stroke(new Path2D(trace.free));
    context.strokeStyle = '#ff2a2a';
    context.stroke(new Path2D(trace.wall));
  };
  const frames = new ShownFrames(draw);
  onShown(root, (shown) => { if (shown) audio.blockTaps.add(tap); else audio.blockTaps.delete(tap); });
  frames.watch(root);
}
