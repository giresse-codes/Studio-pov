import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {LARGEUR_CAR, TexteCraie} from './TexteCraie';
import {cles} from './anim3d';

/* Dessin à la craie qui se trace progressivement (coordonnées locales du tableau, z = 0). */

export const CRAIE = {
  blanc: '#f2f0e6',
  jaune: '#ffd479',
  rose: '#f4a6b8',
  bleu: '#9fd3ff',
  orange: '#f6a96b',
};

type V2 = [number, number];

const avance = (f: number, debut: number, duree: number) => cles(f, [[debut, 0], [debut + Math.max(1, duree), 1]], Easing.inOut(Easing.quad));

/** Trait de craie de a vers b, qui se dessine entre debut et debut + duree */
export const Trait: React.FC<{a: V2; b: V2; debut: number; duree: number; ep?: number; couleur?: string; opacite?: number}> = ({
  a,
  b,
  debut,
  duree,
  ep = 0.024,
  couleur = CRAIE.blanc,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const p = avance(f, debut, duree);
  if (p <= 0 || opacite <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  return (
    <group position={[a[0], a[1], 0.004]} rotation={[0, 0, Math.atan2(dy, dx)]}>
      <mesh position={[(L * p) / 2, 0, 0]}>
        <boxGeometry args={[L * p + ep * 0.6, ep, 0.004]} />
        <meshBasicMaterial color={couleur} transparent opacity={0.93 * opacite} />
      </mesh>
    </group>
  );
};

/** Rectangle de craie (les 4 côtés se tracent l'un après l'autre) */
export const RectCraie: React.FC<{c: V2; w: number; h: number; debut: number; duree: number; couleur?: string; ep?: number}> = ({c, w, h, debut, duree, couleur, ep}) => {
  const [x, y] = c;
  const pts: V2[] = [
    [x - w / 2, y + h / 2],
    [x + w / 2, y + h / 2],
    [x + w / 2, y - h / 2],
    [x - w / 2, y - h / 2],
  ];
  const d = duree / 4;
  return (
    <group>
      {pts.map((p, i) => (
        <Trait key={i} a={p} b={pts[(i + 1) % 4]} debut={debut + i * d} duree={d} couleur={couleur} ep={ep} />
      ))}
    </group>
  );
};

/** Flèche de craie de a vers b (le trait, puis la pointe) */
export const FlecheCraie: React.FC<{a: V2; b: V2; debut: number; duree: number; couleur?: string; ep?: number}> = ({a, b, debut, duree, couleur, ep = 0.03}) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const t = 0.12;
  const pointe = (s: number): V2 => [b[0] - t * Math.cos(ang + s * 0.55), b[1] - t * Math.sin(ang + s * 0.55)];
  return (
    <group>
      <Trait a={a} b={b} debut={debut} duree={duree * 0.7} couleur={couleur} ep={ep} />
      <Trait a={b} b={pointe(1)} debut={debut + duree * 0.7} duree={duree * 0.15} couleur={couleur} ep={ep} />
      <Trait a={b} b={pointe(-1)} debut={debut + duree * 0.85} duree={duree * 0.15} couleur={couleur} ep={ep} />
    </group>
  );
};

/** Cercle de craie qui se trace (anneau dont l'angle grandit) */
export const CercleCraie: React.FC<{c: V2; r: number; debut: number; duree: number; couleur?: string; ep?: number; sx?: number; sy?: number; opacite?: number; arc?: number; depart?: number}> = ({
  c,
  r,
  debut,
  duree,
  couleur = CRAIE.blanc,
  ep = 0.022,
  sx = 1,
  sy = 1,
  opacite = 1,
  arc = 1,
  depart = Math.PI / 2,
}) => {
  const f = useCurrentFrame();
  const p = avance(f, debut, duree) * arc;
  if (p <= 0 || opacite <= 0) return null;
  return (
    // départ en haut (thetaStart = π/2) sans rotation du mesh, pour que l'échelle sx/sy reste horizontale/verticale
    <mesh position={[c[0], c[1], 0.004]} scale={[sx, sy, 1]}>
      <ringGeometry args={[r - ep / Math.min(sx, sy), r, 48, 1, depart, Math.PI * 2 * p]} />
      <meshBasicMaterial color={couleur} transparent opacity={0.93 * opacite} />
    </mesh>
  );
};

/** Texte de craie centré sur cx, qui s'écrit caractère par caractère */
export const MotCraie: React.FC<{texte: string; cx: number; y: number; taille: number; debut: number; duree: number; couleur?: string; opacite?: number}> = ({
  texte,
  cx,
  y,
  taille,
  debut,
  duree,
  couleur = CRAIE.blanc,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const n = Math.floor(cles(f, [[debut, 0], [debut + Math.max(1, duree), texte.length]], Easing.linear));
  const x0 = cx - (texte.length * taille * LARGEUR_CAR) / 2;
  return <TexteCraie texte={texte} position={[x0, y, 0.006]} taille={taille} couleur={couleur} visibles={n} opacite={opacite} />;
};
