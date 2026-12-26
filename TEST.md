# Test: Phase

The stereo phase correlation meter, −1 … +1.

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a
submodule):

```sh
node tools/module-test.mjs Phase.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

| Check | What it checks |
|---|---|
| [test/check-phase-led.mjs](test/check-phase-led.mjs) | The JS path and the WASM path use one LED mapping (`phaseLedOf`): correlation 0 lights LED 3, −0.8 LED 0, 0.65 LED 5, +1 LED 7 |
| [test/check-phase-reading.mjs](test/check-phase-reading.mjs) | No signal or no measured correlation: the needle rests off the scale. A measured correlation goes through. The XTM makes up no phase |
| Links | Each link in the Markdown and HTML of this repo goes to a file that git tracks, and each `#anchor` to a heading |
| The XTM, headless, on ANALYZERS → LOUDNESS | `#visualizerStage .xtm-phase-needle` (1). No part goes out of its module. No script error |
| The XTM, headless, on ANALYZERS → NORCY | The PHASE module shows its model number, M438, and its meter. No part goes out of its module. No script error |
| The Tap API (only when the Tap answers on :8467; GET only) | `/api/mxl/rings` gives 200 JSON with the listed keys |

Exit 0: each part passed or was skipped. A failure shows the reason below the summary table. The screenshot is in the
scratch folder.

`npx tsc --noEmit -p .` in the XTM checks the types. `npm run build:wasm` in the XTM compiles `assembly/`.

## Test by hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Play the same tone on the two channels. Make sure that the phase reads +1. Stop the tone: the needle rests left of −1, off the scale.
2. TONES → REF TONES, CHANNEL Ø 180°. On ANALYZERS → NORCY, make sure that the PHASE meter reads −1, red below 0.
3. Play uncorrelated noise left and right. Make sure that it is near 0 and that LED 3 lights, with the WASM loaded and with it blocked.
4. Change the theme. Make sure that the phase meter changes with it (the LED row, the McCurdy window, the MXL housings).

Last test by hand: no record.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks each Markdown link on each push, on each pull request
and each week (two at a time; a 429 counts as a pass). To check the links to other sites, add `--external` to the
command above.
