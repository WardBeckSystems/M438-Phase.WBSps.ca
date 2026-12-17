// Two opposite signals read −1
import { phaseAccumulate, phaseCorrelationOf, phaseLedOf } from '../web/dsp/phase-correlation';

const fs = 48000, alpha = 1 - Math.exp(-1 / (0.3 * fs)); // 300 ms
const st: any = { sL2: 0, sR2: 0, sLR: 0 };
for (let i = 0; i < fs; i++) {
  const x = Math.sin(2 * Math.PI * 1000 * i / fs);
  phaseAccumulate(st, alpha, x, -x);
}
const corr = phaseCorrelationOf(st, true);
console.log(corr.toFixed(2), phaseLedOf(corr, true)); // -1.00 0
