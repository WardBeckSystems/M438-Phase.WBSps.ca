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
