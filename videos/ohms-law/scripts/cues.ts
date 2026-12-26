import {ampsShown, ohmsAt, passes} from '../src/flow';
import {DURATION, T} from '../src/timing';
/** Prints every moment the sound has to follow, in frames. */
const steps = (fn: (f: number) => number) => { const out: [number, number][] = []; for (let f = 1; f < DURATION; f++) { const a = Math.round(fn(f - 1)), b = Math.round(fn(f)); if (a !== b) out.push([f, b]); } return out; };
console.log(JSON.stringify({T, passes: passes(), digits: steps((f) => ampsShown(f)*10), ohms: steps(ohmsAt)}));
