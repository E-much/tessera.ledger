import {Easing, interpolate, spring} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Manrope';
import {FPS} from './timing';
export const {fontFamily} = loadFont('normal', {weights: ['500', '700'], subsets: ['latin', 'greek']});
export const INK = '#1A1A1A', GREEN = '#1F9D55', GREY = '#767676', WHITE = '#FFFFFF', STROKE = 9;
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
/** Ease-in-out from 0 to 1. */
export const ease = (f: number, start: number, length: number) => interpolate(f, [start, start + length], [0, 1], {easing: easeInOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** Soft spring from 0 to 1. */
export const rise = (f: number, start: number) => spring({frame: f - start, fps: FPS, config: {damping: 18, stiffness: 120}});
