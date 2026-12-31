# M438-Phase.WBSps.ca

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **M438 Phase Meter** | PHASE BETWEEN LEFT AND RIGHT | [#analyzer-2](https://xtm.wbsps.ca/#analyzer-2) | new module | [assembly](https://github.com/WardBeckSystems/M438-Phase.WBSps.ca/tree/main/assembly) |
<!-- /made:top -->

The **M438** phase meter of the Ward-Beck XTM: do left and right work together or cancel? It shows the stereo phase correlation, -1 … +1, from smoothed L², R² and L·R products (+1 when there is no signal).

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

### M438 Phase Meter

#### What it is for

The M438 shows how well the left and the right channel fit together. Use it to find a flipped channel before the programme becomes thin or silent in mono.

#### How it works

The meter compares the two channels of the selected input all the time. +1 means that both channels are the same. 0 means that they have nothing in common. Below 0, a part of the sound cancels when a listener hears it in mono. With no signal, the needle rests off the scale to the left of −1.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Phase scale** | Shows the correlation from −1 to +1. The red part, OUT, is below 0, and MONO is at +1. |

#### How to check that a programme is safe in mono

1. Hold the key of INPUT 1 to open the list of inputs.
2. Pick the source that you want to see.
3. Play the programme for a minute.
4. Watch the needle on the Phase scale.

**Result:** The needle stays between 0 and +1 most of the time.

#### How to find a flipped channel

1. Select the source and play speech in the middle, or a mono tone.
2. Look at the needle: near −1 shows that one channel is flipped.
3. Open the Trim Module M425 for this source and push Ø on one channel.
4. Pick the flow that ends in .Trimmed as the input.

**Result:** The needle goes to +1.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The needle stands to the left of −1. | There is no signal. | Pick a source that plays. |
| The needle stays at +1 with a stereo source. | Both channels have the same sound, so the source is mono. | Check the source and its two connections. |
| The needle goes below 0 for short moments. | Wide effects and reverb can do this. | This is normal when it is short. Correct it only when the needle stays below 0. |

### T760 Lissajous

#### What it is for

The T760 draws the left channel against the right channel as a picture. Use it to see the width and the direction of a stereo sound, and which channel is missing or flipped.

#### How it works

M is at the top and is mono, the sum of both channels. L is at the upper left, R at the upper right, and S, the difference, at the right. Each pair of samples makes a point, so the picture leans to the side that is louder. A point at the ring is at the limit.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Lissajous screen** | Shows the picture. A line up to M is mono, a round cloud is wide stereo, and a line along S is a flipped channel. The ring turns red at the limit. |

#### How to read a stereo sound

1. Hold the key of INPUT 1 to open the list of inputs.
2. Pick the source that you want to see.
3. Play the sound.
4. Look at the direction of the picture.
5. Look at its width.

**Result:** An upright, slightly wide cloud is a normal stereo mix.

#### How to find a missing channel

1. Play a sound that must be in the middle.
2. Look for a line that points only to L or only to R.
3. Check the connection of the other channel.

**Result:** The line points up to M when both channels are there.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The screen shows no picture. | There is no signal. | Pick a source that plays. |
| The picture is a flat line along S. | One channel is flipped. | Push Ø of one channel on the Trim Module M425. |
| The ring is red. | One channel is at full scale, or both have the same sound above −3 dBFS. | Turn the source down. |
<!-- /made:manual -->

## Front

<!-- made:front -->
<img src="docs/front.png" alt="The front of the M438 Phase Meter" height="560">
<!-- /made:front -->

## In its bucket

<!-- made:bucket -->
<img src="docs/bucket.png" alt="The whole bucket: ANALYZER in the XTM" width="100%">
<!-- /made:bucket -->

## Its board

<!-- made:board -->
Hold the model number M438 for 0.6 s: the board opens.

<img src="docs/pcb.png" alt="The board: IN, GUIDE, CIRCUIT, SETTINGS, OUT" width="100%">
<!-- /made:board -->

## How to use

<!-- made:use -->
Open the XTM at [#analyzer-2](https://xtm.wbsps.ca/#analyzer-2).

1. HOLD input key 4 to open the list.
2. PICK the first POD-33 in the list.
3. TURN LEVEL on that POD-33, TONES, to −18.
4. WATCH the needle go to +1, MONO.
5. TURN CHANNEL on that POD-33 to Ø.
6. WATCH for red OUT. One side is flipped.
<!-- /made:use -->

The steps are in [module.json](module.json). The meter reads the sound on the console's
input. Read it like this:

| Needle | Meaning |
|---|---|
| +1, MONO | Left and right are the same |
| Off the scale, left of −1 | No reading: no signal, or the source measures no phase |
| 0 | Left and right are not related (wide stereo) |
| −1, OUT (red) | One side is flipped. In mono the sound cancels. Flip one side (the Ø key of the M425) |

## Ins and outs

<!-- made:io -->
In: audio; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## API

The meter has no Tap API of its own. The Tap's own correlation for each flow (`/api/mxl/rings`, `phase`) is calculated in
its MXL ring meter (`apps/mxl`), in the same pass as the levels, so it stays there.

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `lissajousBlock(state, inputLeft, inputRight)` | [web/dsp/lissajous-points.ts](web/dsp/lissajous-points.ts) | Puts the block's left, right pairs at an even step into `state.xy` (LISSAJOUS_POINTS of them, interleaved) for the X-Y meter of the MXL phase unit … |
| `computePhaseAlpha(engine, sampleRate)` | [web/dsp/phase-correlation.ts](web/dsp/phase-correlation.ts) | Sets the phase integration coefficient of the engine (300 milliseconds time constant) for `sampleRate`. |
| `phaseAccumulate(state, alpha, leftSample, rightSample)` | [web/dsp/phase-correlation.ts](web/dsp/phase-correlation.ts) | Adds one calibrated stereo sample pair to the smoothed products. |
| `phaseCorrelationOf(state, hasSignal)` | [web/dsp/phase-correlation.ts](web/dsp/phase-correlation.ts) | Gives the correlation (−1.0 … +1.0), or 1.0 when there is no signal. |
| `const PHASE_LED_LIMITS` | [web/dsp/phase-correlation.ts](web/dsp/phase-correlation.ts) | The upper limits of LEDs 0 … 6 on the correlation scale. |
| `phaseLedOf(correlation, hasSignal)` | [web/dsp/phase-correlation.ts](web/dsp/phase-correlation.ts) | Gives the LED (0 = −1.0 out of phase … 7 = +1.0 mono, in phase) for a correlation, or −1 when there is no signal. |
| `measuredPhase(levels)` | [web/dsp/phase-reading.ts](web/dsp/phase-reading.ts) | Gives the measured correlation (−1 … +1) of a frame, or null when it has no signal or no measured correlation. |
| `const PHASE_REST` | [web/dsp/phase-reading.ts](web/dsp/phase-reading.ts) | The position of the needle with no reading, on the −1 … +1 scale: just past OUT, off the scale. |
| `const phaseNeedleAt` | [web/dsp/phase-reading.ts](web/dsp/phase-reading.ts) | Gives the position of the needle for a reading (null: PHASE_REST). |
| `phaseSideBlock(state, inputLeft, inputRight, sampleRate)` | [web/dsp/phase-side.ts](web/dsp/phase-side.ts) | Gives LEAD (−1) or LAG (+1): the side of in-phase that the right channel is on. |
| `renderMxlLissajous(isPowered)` | [web/mxl-lissajous.ts](web/mxl-lissajous.ts) | Gives the SVG (Scalable Vector Graphics) of the Lissajous meter: the housing, the graticule and the empty trace paths. |
| `class MxlLissajous` | [web/mxl-lissajous.ts](web/mxl-lissajous.ts) | Draws the trace of each frame into the newest path and moves the older traces down (the phosphor). |
| `centred(variant)` | [web/mxl-phase.ts](web/mxl-phase.ts) | Gives the housing of the phase meter: the selected one, but a quadrant becomes the centred DIN square and a bend the round dial. |
| `renderMxlPhaseMeter(isPowered)` | [web/mxl-phase.ts](web/mxl-phase.ts) | Gives the SVG (Scalable Vector Graphics) of the COS φ meter (housing, scale, needle at rest). |
| `class MxlPhaseNeedle` | [web/mxl-phase.ts](web/mxl-phase.ts) | Turns the COS φ needle for a correlation and a side: φ = side · acos(correlation), with the damping of a movement. |
| `class PhaseMeter` | [web/phase-meter.ts](web/phase-meter.ts) | One phase correlation meter. |
| `phaseLedKey(led, mcCurdy)` | [web/runtime/phase-leds.ts](web/runtime/phase-leds.ts) | Gives the change key: the lit position, plus 100 for the McCurdy skin. |
| `paintPhaseLeds(elements, led, on, mcCurdy)` | [web/runtime/phase-leds.ts](web/runtime/phase-leds.ts) | Lights LED `led` of the eight and sets the others off, in the colours of the skin. |
| `const MC_PHASE_OFF` | [web/skins/mccurdy/phase-window.ts](web/skins/mccurdy/phase-window.ts) | The unlit colour of the McCurdy phase segments. |
| `const MC_PHASE_ON` | [web/skins/mccurdy/phase-window.ts](web/skins/mccurdy/phase-window.ts) | The lit colour of the McCurdy phase segments. |
| `renderMcPhaseWindow()` | [web/skins/mccurdy/phase-window.ts](web/skins/mccurdy/phase-window.ts) | Gives the SVG (Scalable Vector Graphics) of the McCurdy phase window and its 8 segments. |
| `const MC_PHASE_WINDOW` | [web/skins/mccurdy/phase-window.ts](web/skins/mccurdy/phase-window.ts) | The SVG of the McCurdy phase window, made once. |
| `wbsPhaseColors(position)` | [web/skins/wbs/phase-leds.ts](web/skins/wbs/phase-leds.ts) | Gives the lit and unlit colours of the WBS lamp at `position`: red (0 … 1), amber (2 … 3), green (4 … 7). |
| `renderPhaseLedRow()` | [web/skins/wbs/phase-leds.ts](web/skins/wbs/phase-leds.ts) | Gives the SVG (Scalable Vector Graphics) of the 8 WBS round lamps with their bezels. |

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-btn`, `data-cx`, `data-cy`, `data-gain`, `data-ink`, `data-lit`, `data-r`, `data-scale`, `data-turn`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
The example [docs/example.ts](docs/example.ts):

```ts
// Two opposite signals read −1
import { phaseAccumulate, phaseCorrelationOf, phaseLedOf } from '../web/dsp/phase-correlation';

const sampleRate = 48000, alpha = 1 - Math.exp(-1 / (0.3 * sampleRate)); // 300 milliseconds
const state: any = { sL2: 0, sR2: 0, sLR: 0 };
for (let sampleIndex = 0; sampleIndex < sampleRate; sampleIndex++) {
  const sample = Math.sin(2 * Math.PI * 1000 * sampleIndex / sampleRate);
  phaseAccumulate(state, alpha, sample, -sample);
}
const correlation = phaseCorrelationOf(state, true);
console.log(correlation.toFixed(2), phaseLedOf(correlation, true)); // -1.00 0
```

Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

Build it with any TypeScript bundler, in the folder that holds this repo and the XTM's `src/`.

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `Phase.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/app/telemetry-entry.ts`):

  ```ts
  import { measuredPhase } from '../../Phase.WBSps.ca/web/dsp/phase-reading';
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

- **The measurement:** `web/dsp/` (JavaScript) or `assembly/` (AssemblyScript). The XTM's `src/` gives only types to `web/dsp/`.
- **The needle meter:** `new PhaseMeter(art)` in `web/phase-meter.ts`, then `set(corr)` in each frame (`null`: no reading). `art` gives the
  console's VU meter, which it copies.

`web/phase-meter.ts` and `web/mxl-phase.ts` get `VU_RED` and `MeterArt` through the XTM shells `src/meters/vu-scale.ts`
and `src/meters/meter-art.ts`, not from VU.WBSps.ca or WebRouter.

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs Phase.WBSps.ca
```
<!-- /made:test -->

## MIDI 2.0

The draft profile is in [`midi/README.md`](midi/README.md) and `midi/profile.json`. This module has no Tap plugin, so it is not a MIDI 2.0 device yet.
Both files are generated: do not edit them by hand.

## Install

The XTM build includes this module. `npm run build:wasm` in the XTM compiles `assembly/`. There is no separate install step.

## Where it shows

| Place | Face |
|---|---|
| ANALYZERS → NORCY, under the M439 audio analyzer, in every look | The PHASE module, M438: the console's VU meter with the scale −1 … +1 |
| The centre of the console | A row of 8 lamps (Ward-Beck.com: green = in phase, red = out of phase), or the red window (McCurdyRadio.com) |
| The centre of the console, MXL look | PHASE (COS φ) and LISSAJOUS. A push on the word PHASE changes its range |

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

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
