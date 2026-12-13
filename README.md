# Phase.WBSps.ca

The **phase** meter of the Ward-Beck XTM: stereo phase correlation, -1 … +1, from smoothed L², R² and L·R products (+1 when there is no signal).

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
| `web/phase-meter.ts` | The console's VU printed again −1 … +1 (`PhaseMeter`) |
| `web/mxl-phase.ts` | The MXL COS φ meter and its needle |
| `web/mxl-lissajous.ts` | The MXL Lissajous meter and its phosphor trace |
| `web/runtime/phase-leds.ts` | Lights the phase LED row in each frame |
| `web/skins/wbs/phase-leds.ts` | The WBS round lamps |
| `web/skins/mccurdy/phase-window.ts` | The McCurdy red segment window |
| `web/phase.css` | The styles of the phase meter |
| `test/check-phase-led.mjs` | Checks that the JS and WASM paths light the same LED for the same correlation |
| `test/module-test.json` | The checks for `tools/module-test.mjs` (see [TEST.md](TEST.md)) |

The AssemblyScript in `assembly/` compiles with the rest of the meter DSP into one WebAssembly module
(`public/meter-dsp.wasm`) in [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) (`npm run build:wasm`), where
this repo is mounted as `Phase.WBSps.ca/`. One function per file. The engine's shared parts (buffers, sample rate,
calibration, `processBlock`) stay in the XTM's `assembly/core/`.

`web/phase-meter.ts` and `web/mxl-phase.ts` get `VU_RED` and `MeterArt` through the XTM shells `src/meters/vu-scale.ts`
and `src/meters/meter-art.ts`, not from VU.WBSps.ca or WebRouter.

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
