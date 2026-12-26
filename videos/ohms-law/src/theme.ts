import {Easing, interpolate, spring} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Manrope';
import {FPS, OHMS_A, OHMS_B, T} from './timing';
export const {fontFamily} = loadFont('normal', {weights: ['500', '700'], subsets: ['latin', 'greek']});
export const INK = '#1A1A1A', GREEN = '#1F9D55', GREY = '#767676', WHITE = '#FFFFFF', STROKE = 9;
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Ease-in-out from 0 to 1. */
export const ease = (f: number, start: number, length: number) => interpolate(f, [start, start + length], [0, 1], {easing: easeInOut, ...clamp});
/** Soft spring from 0 to 1. A lower damping overshoots more. */
export const rise = (f: number, start: number, damping = 17, stiffness = 120) => spring({frame: f - start, fps: FPS, config: {damping, stiffness}});
/** Resistance at any frame. The label, the equation, the readout and the dot speed all follow this one number. */
export const ohmsAt = (f: number) => OHMS_A + (OHMS_B - OHMS_A)*ease(f, T.increase.change, T.increase.length);
let ctx: CanvasRenderingContext2D | null = null;
/** Text width in Manrope Bold. */
export const measure = (text: string, size: number) => { ctx ??= document.createElement('canvas').getContext('2d')!; ctx.font = `700 ${size}px ${fontFamily}`; return ctx.measureText(text).width; };
