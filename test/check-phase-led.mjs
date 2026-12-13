/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Checks that the JS path and the WASM path light the same phase LED for the same correlation (Phase#1).
 *
 * Why: the WASM path used a linear mapping (round((corr + 1) * 3.5)), so corr 0 lit LED 4 with the WASM and LED 3
 * without it. This check gives the LED of phaseLedOf at known correlations, and checks that the two XTM engine files
 * call phaseLedOf and that phaseLedLinear is gone.
 * Run: node Phase.WBSps.ca/test/check-phase-led.mjs (from the XTM; module-test.mjs runs it).
 */
import { build } from 'rolldown';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = await build({ input: join(repo, 'web', 'dsp', 'phase-correlation.ts'), write: false, output: { format: 'esm' },
  logLevel: 'silent' });
const P = await import(`data:text/javascript;base64,${Buffer.from(out.output[0].code).toString('base64')}`);

// The correlation → the LED that must light (0 = out of phase … 7 = mono).
const want = [[-1.0, 0], [-0.8, 0], [-0.75, 0], [-0.6, 1], [-0.3, 2], [0, 3], [0.05, 3], [0.3, 4], [0.65, 5], [0.8, 6], [0.95, 7], [1.0, 7]];
const bad = [];
for (const [corr, led] of want) {
  const got = P.phaseLedOf(corr, true);
  if (got !== led) bad.push(`corr ${corr}: LED ${got}, not ${led}`);
}
if (P.phaseLedOf(0.5, false) !== -1) bad.push('no signal: an LED lit');
if ('phaseLedLinear' in P) bad.push('phaseLedLinear is still exported');

// The two XTM engine paths (only when this repo is in the XTM).
const engine = join(repo, '..', 'src', 'audio', 'engine');
for (const f of ['js-levels.ts', 'wasm-levels.ts']) {
  const p = join(engine, f);
  if (existsSync(p) && !/= phaseLedOf\(/.test(readFileSync(p, 'utf8'))) bad.push(`${f} does not call phaseLedOf`);
}
if (bad.length) { console.error(`FAILED: ${bad.join('; ')}`); process.exit(1); }
console.log(`Phase LED: one mapping (phaseLedOf) for the JS and WASM paths; ${want.length} correlations give the correct LED`);
