/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Turns the samples of one frame into the path data of the Lissajous beam, inside a circular hard limit.
 *
 * Why: the beam is one vector that moves from sample to sample, so the path is a connected curve (Catmull-Rom), not dots.
 * The circle is a wall (user, 2026-12-29): the beam cannot pass it, it runs along it, and those segments are given apart so
 * that they are drawn red. Used by: ../mxl-lissajous.ts.
 */

/** The path data of one frame: the segments inside the circle, and the segments that touch the wall. */
export interface LissajousTrace { free: string; wall: string }

interface BeamPoint { horizontal: number; vertical: number; atWall: boolean }

/** Gives the point, moved back onto the circle when it is outside it. The position is relative to the centre. */
function limited(horizontal: number, vertical: number, radius: number): BeamPoint {
  const distance = Math.hypot(horizontal, vertical);
  if (distance <= radius) return { horizontal, vertical, atWall: false };
  return { horizontal: (horizontal * radius) / distance, vertical: (vertical * radius) / distance, atWall: true };
}

/** `points` holds interleaved left, right samples in time order; `scale` is the length on the glass of a sample of 1. */
export function lissajousTrace(points: Float32Array, centreHorizontal: number, centreVertical: number, radius: number, scale: number): LissajousTrace {
  const beam: BeamPoint[] = [];
  for (let sampleIndex = 0; sampleIndex < points.length; sampleIndex += 2) {
    const left = points[sampleIndex]!, right = points[sampleIndex + 1]!;
    beam.push(limited((right - left) * scale, -(left + right) * scale, radius));
  }
  const position = (horizontal: number, vertical: number) => `${(centreHorizontal + horizontal).toFixed(1)} ${(centreVertical + vertical).toFixed(1)}`;
  const trace: LissajousTrace = { free: '', wall: '' };
  const endIndex = { free: -1, wall: -1 };
  for (let pointIndex = 0; pointIndex + 1 < beam.length; pointIndex++) {
    const from = beam[pointIndex]!, to = beam[pointIndex + 1]!;
    const kind = from.atWall || to.atWall ? 'wall' : 'free';
    let segment: string;
    if (from.atWall && to.atWall && from.horizontal * to.horizontal + from.vertical * to.vertical > 0) {
      // Both on the wall and less than a quarter turn apart: the beam slides along the circle.
      const clockwise = from.horizontal * to.vertical - from.vertical * to.horizontal > 0 ? 1 : 0;
      segment = `A${radius} ${radius} 0 0 ${clockwise} ${position(to.horizontal, to.vertical)}`;
    } else if (kind === 'wall') {
      segment = `L${position(to.horizontal, to.vertical)}`;
    } else {
      const before = beam[pointIndex - 1] ?? from, after = beam[pointIndex + 2] ?? to;
      const first = limited(from.horizontal + (to.horizontal - before.horizontal) / 6, from.vertical + (to.vertical - before.vertical) / 6, radius);
      const second = limited(to.horizontal - (after.horizontal - from.horizontal) / 6, to.vertical - (after.vertical - from.vertical) / 6, radius);
      segment = `C${position(first.horizontal, first.vertical)} ${position(second.horizontal, second.vertical)} ${position(to.horizontal, to.vertical)}`;
    }
    if (endIndex[kind] !== pointIndex) trace[kind] += `M${position(from.horizontal, from.vertical)}`;
    trace[kind] += segment;
    endIndex[kind] = pointIndex + 1;
  }
  return trace;
}
