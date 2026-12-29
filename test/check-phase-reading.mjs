/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Checks that the PHASE needle shows only a measured correlation.
 *
 * Why: a frame without a correlation got one from the level difference, the level stream of a host kept the last or the
 * default one (+1), and silence read +1: made-up readings. phase-reading.ts has no imports, so Node runs it; the other
 * files are read as text, without their comments.
 * Run: node SUB MODULE - Phase.WBSps.ca/test/check-phase-reading.mjs (from the XTM (Ward-Beck XTM console); module-test.mjs runs it).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** Gives the text of a file, from this folder, without its comments. */
const code = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

test('no signal or no measured correlation: no reading, the needle off the scale', async () => {
  const { measuredPhase, phaseNeedleAt } = await import('../web/dsp/phase-reading.ts');
  const none = [null, undefined, {}, { hasAudio: true }, { hasAudio: true, phaseCorrelation: null }, { hasAudio: true, phaseCorrelation: NaN }, { hasAudio: false, phaseCorrelation: 1 }];
  for (const levels of none) {
    assert.equal(measuredPhase(levels), null, JSON.stringify(levels));
    assert.ok(phaseNeedleAt(measuredPhase(levels)) < -1);
  }
});

test('a measured correlation goes through', async () => {
  const { measuredPhase, phaseNeedleAt } = await import('../web/dsp/phase-reading.ts');
  for (const correlation of [-1, -0.4, 0, 0.7, 1]) {
    assert.equal(measuredPhase({ hasAudio: true, phaseCorrelation: correlation }), correlation);
    assert.equal(phaseNeedleAt(correlation), correlation);
  }
});

test('the view gives the needles the measured phase only', () => {
  const sets = [...code('../../src/views/data-stream-view.ts').matchAll(/haseMeter\?\.set\((.*?)\);/g)].map((match) => match[1]);
  assert.deepEqual(sets, ['phase']);
  assert.match(code('../../src/views/data-stream-view.ts'), /const phase = measuredPhase\(levels\);/);
});

test('a level stream, which has no phase, clears the correlation', () => {
  const streamLevels = code('../../src/app/stream-levels.ts');
  assert.match(streamLevels, /\w+\.phaseCorrelation = undefined/);
  assert.equal(code('../../src/app/device-selector.ts').match(/applyStreamLevels\(audio\.currentLevels/g)?.length, 2);
});
