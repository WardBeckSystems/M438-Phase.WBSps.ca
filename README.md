# Phase.WBSps.ca

The **M438** phase meter of the Ward-Beck XTM: do left and right work together or cancel? It shows the stereo phase correlation, -1 … +1, from smoothed L², R² and L·R products (+1 when there is no signal).

## How to use

The steps are in [module.json](module.json). The meter reads the sound on the console's
input. Read it like this:

| Needle | Meaning |
|---|---|
| +1, MONO | Left and right are the same |
| Off the scale, left of −1 | No reading: no signal, or the source measures no phase |
| 0 | Left and right are not related (wide stereo) |
| −1, OUT (red) | One side is flipped. In mono the sound cancels. Flip one side (the Ø key of the M425) |

## Where it shows

| Place | Face |
|---|---|
| TONES, and the DATA tab in the Ward-Beck.ca, McCurdyRadio.ca and British looks | The PHASE module, M438: the console's VU meter with the scale −1 … +1 |
| The centre of the console | A row of 8 lamps (Ward-Beck.com: green = in phase, red = out of phase), or the red window (McCurdyRadio.com) |
| The centre of the console, MXL look | PHASE (COS φ) and LISSAJOUS. A push on the word PHASE changes its range |

## API

The meter has no Tap API of its own. The Tap's own correlation for each flow (`/api/mxl/rings`, `phase`) is calculated in
its MXL ring meter (`apps/mxl`), in the same pass as the levels, so it stays there.

## Files

| File | Job |
|---|---|
| `assembly/constants.ts` | The time constant and the denominator guard |
| `assembly/state.ts` | The smoothing coefficient, the smoothed products and the correlation |
| `assembly/setPhaseSmoothing.ts` | Sets the smoothing for the sample period |
| `assembly/processPhaseSample.ts` | One sample of the L², R² and L·R integrators |
| `assembly/updatePhaseCorrelation.ts` | The correlation from the smoothed products |
| `web/dsp/phase-correlation.ts` | The JavaScript correlation (when the WASM is not loaded) and the one LED mapping (`PHASE_LED_LIMITS`, `phaseLedOf`) for the JS and WASM paths |
| `web/dsp/phase-side.ts` | LEAD or LAG: the side of in-phase |
| `web/dsp/lissajous-points.ts` | The points of the Lissajous trace from a block |
| `web/dsp/phase-reading.ts` | The reading of the needle: a measured correlation, or none |
| `test/check-phase-reading.mjs` | Checks that the needle shows only a measured correlation |
| `web/phase-meter.ts` | The console's VU printed again −1 … +1 (`PhaseMeter`) |
| `web/mxl-phase.ts` | The MXL COS φ meter and its needle |
| `web/mxl-lissajous.ts` | The MXL Lissajous meter and its phosphor trace |
| `web/runtime/phase-leds.ts` | Lights the phase LED row in each frame |
| `web/skins/wbs/phase-leds.ts` | The WBS round lamps |
| `web/skins/mccurdy/phase-window.ts` | The McCurdy red segment window |
| `web/phase.css` | The styles of the phase meter |
| `test/check-phase-led.mjs` | Checks that the JS and WASM paths light the same LED for the same correlation |
| `module.json` | The card of the meter: its model number, its archive module, its core code and its guide |
| `test/module-test.json` | The checks for `tools/module-test.mjs` (see [TEST.md](TEST.md)) |

The AssemblyScript in `assembly/` compiles with the rest of the meter DSP into one WebAssembly module
(`public/meter-dsp.wasm`) in [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) (`npm run build:wasm`), where
this repo is mounted as `Phase.WBSps.ca/`. One function per file. The engine's shared parts (buffers, sample rate,
calibration, `processBlock`) stay in the XTM's `assembly/core/`.

## Build with it

Two opposite signals read −1:

```ts
import { phaseAccumulate, phaseCorrelationOf, phaseLedOf } from './Phase.WBSps.ca/web/dsp/phase-correlation';

const fs = 48000, alpha = 1 - Math.exp(-1 / (0.3 * fs)); // 300 ms
const st: any = { sL2: 0, sR2: 0, sLR: 0 };
for (let i = 0; i < fs; i++) {
  const x = Math.sin(2 * Math.PI * 1000 * i / fs);
  phaseAccumulate(st, alpha, x, -x);
}
const corr = phaseCorrelationOf(st, true);
console.log(corr.toFixed(2), phaseLedOf(corr, true)); // -1.00 0
```

Build it with any TypeScript bundler, in the folder that holds this repo and the XTM's `src/`.

## Reuse it

- **The measurement:** `web/dsp/` (JavaScript) or `assembly/` (AssemblyScript). The XTM's `src/` gives only types to `web/dsp/`.
- **The needle meter:** `new PhaseMeter(art)` in `web/phase-meter.ts`, then `set(corr)` in each frame (`null`: no reading). `art` gives the
  console's VU meter, which it copies.

`web/phase-meter.ts` and `web/mxl-phase.ts` get `VU_RED` and `MeterArt` through the XTM shells `src/meters/vu-scale.ts`
and `src/meters/meter-art.ts`, not from VU.WBSps.ca or WebRouter.

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
