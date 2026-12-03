import {Easing, interpolate, spring} from 'remotion';

/* Repères temporels et utilitaires du test « ClasseTest3D » (tout est piloté par la frame). */

export const FPS = 30;
export const DUREE = 15 * FPS;
export const LARGEUR = 1080;
export const HAUTEUR = 1920;

export const sec = (s: number) => Math.round(s * FPS);

export const T = {
  zoomDebut: sec(3),
  zoomFin: sec(6),
  ligne1: sec(6.3),
  ligne2: sec(7.8),
  ligne3: sec(9.3),
  dureeLigne: sec(1.2),
  resultat: sec(10.7),
  dezoomDebut: sec(12),
  dezoomFin: sec(13.6),
  mainLevee: sec(12.8),
};

const ease = Easing.inOut(Easing.cubic);

/** interpolation douce entre des clés [frame, valeur] */
export const cles = (frame: number, k: [number, number][], easing = ease) =>
  interpolate(
    frame,
    k.map((c) => c[0]),
    k.map((c) => c[1]),
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing},
  );

/** 0 → 1 avec rebond, à partir d'une frame */
export const rebond = (frame: number, debut: number, damping = 12) =>
  frame < debut ? 0 : spring({frame: frame - debut, fps: FPS, config: {damping, stiffness: 140, mass: 0.7}});
