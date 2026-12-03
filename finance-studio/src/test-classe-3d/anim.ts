import {Easing, interpolate} from 'remotion';

export const doux = Easing.bezier(0.45, 0, 0.25, 1);

/** 0 → 1 entre a et b (secondes), lissé. */
export const p = (t: number, a: number, b: number, e = doux) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const mix3 = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];
