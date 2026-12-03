import {Easing, interpolate, spring} from 'remotion';

/* Utilitaires d'animation de la série « Cours en classe » (tout est piloté par la frame). */

export const FPS = 30;
export const LARGEUR = 1080;
export const HAUTEUR = 1920;

export const sec = (s: number) => Math.round(s * FPS);

/** interpolation douce entre des clés [frame, valeur] (clés triées) */
export const cles = (frame: number, k: [number, number][], easing = Easing.inOut(Easing.cubic)) =>
  interpolate(
    frame,
    k.map((c) => c[0]),
    k.map((c) => c[1]),
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing},
  );

/** 0 → 1 avec rebond, à partir d'une frame */
export const rebond = (frame: number, debut: number, damping = 12) =>
  frame < debut ? 0 : spring({frame: frame - debut, fps: FPS, config: {damping, stiffness: 140, mass: 0.7}});
