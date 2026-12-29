/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Checks that the JavaScript path and the WASM (WebAssembly) path light the same phase LED (Light-Emitting Diode) for
 * the same correlation (Phase#1).
 *
 * Why: the WASM path used a linear mapping (round((correlation + 1) * 3.5)), so correlation 0 lit LED 4 with the WASM
 * and LED 3 without it. This check gives the LED of phaseLedOf at known correlations, and checks that the two XTM (Ward-Beck
 * XTM console) engine files
 * call phaseLedOf and that phaseLedLinear is gone.
 * Run: node SUB MODULE - Phase.WBSps.ca/test/check-phase-led.mjs (from the XTM; module-test.mjs runs it).
 */
import { build } from 'rolldown';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = await build({ input: join(repository, 'web', 'dsp', 'phase-correlation.ts'), write: false, output: { format: 'esm' },
  logLevel: 'silent' });
const phaseCorrelation = await import(`data:text/javascript;base64,${Buffer.from(out.output[0].code).toString('base64')}`);

// The correlation → the LED that must light (0 = out of phase … 7 = mono).
const want = [[-1.0, 0], [-0.8, 0], [-0.75, 0], [-0.6, 1], [-0.3, 2], [0, 3], [0.05, 3], [0.3, 4], [0.65, 5], [0.8, 6], [0.95, 7], [1.0, 7]];
const bad = [];
for (const [correlation, led] of want) {
  const got = phaseCorrelation.phaseLedOf(correlation, true);
  if (got !== led) bad.push(`corr ${correlation}: LED ${got}, not ${led}`);
}
if (phaseCorrelation.phaseLedOf(0.5, false) !== -1) bad.push('no signal: an LED lit');
if ('phaseLedLinear' in phaseCorrelation) bad.push('phaseLedLinear is still exported');

// The two XTM engine paths (only when this repository is in the XTM).
const engine = join(repository, '..', 'src', 'audio', 'engine');
for (const fileName of ['js-levels.ts', 'wasm-levels.ts']) {
  const filePath = join(engine, fileName);
  if (existsSync(filePath) && !/= phaseLedOf\(/.test(readFileSync(filePath, 'utf8'))) bad.push(`${fileName} does not call phaseLedOf`);
}
if (bad.length) { console.error(`FAILED: ${bad.join('; ')}`); process.exit(1); }
console.log(`Phase LED: one mapping (phaseLedOf) for the JS and WASM paths; ${want.length} correlations give the correct LED`);
