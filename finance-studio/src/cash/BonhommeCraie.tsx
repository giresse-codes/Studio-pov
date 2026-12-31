import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ClesPose, Pose, poseA, POSES} from '../composants/Bonhomme';
import {CRAIE, MUR, rond, useEncre} from './MurCraie';

export type Humeur = 'neutre' | 'content' | 'surpris' | 'inquiet' | 'malin' | 'dort' | 'triste';
const HUMEURS: Record<Humeur, {sG: string; sD: string; bouche: string; oeil: number; ferme?: boolean}> = {
  neutre: {sG: 'M -34 -26 L -12 -28', sD: 'M 12 -28 L 34 -26', bouche: 'M -16 26 L 16 26', oeil: 6},
  content: {sG: 'M -36 -26 Q -24 -38 -12 -28', sD: 'M 12 -28 Q 24 -38 36 -26', bouche: 'M -26 16 Q 0 46 26 16', oeil: 7},
  surpris: {sG: 'M -38 -36 Q -24 -48 -10 -38', sD: 'M 10 -38 Q 24 -48 38 -36', bouche: 'M 0 16 C -14 16 -14 40 0 40 C 14 40 14 16 0 16', oeil: 9},
  inquiet: {sG: 'M -36 -22 L -12 -34', sD: 'M 12 -34 L 36 -22', bouche: 'M -24 30 Q -12 18 0 28 T 24 26', oeil: 7},
  malin: {sG: 'M -36 -28 L -12 -24', sD: 'M 12 -32 Q 24 -44 36 -32', bouche: 'M -18 24 Q 8 34 26 14', oeil: 7},
  dort: {sG: '', sD: '', bouche: 'M -10 26 Q 0 32 10 26', oeil: 0, ferme: true},
  triste: {sG: 'M -36 -20 L -14 -32', sD: 'M 14 -32 L 36 -20', bouche: 'M -20 34 Q 0 16 20 34', oeil: 7},
};

/** Tête à la craie, visage compris, centrée en (0, 0), rayon 62. */
export const TeteCraie: React.FC<{humeur: Humeur; couleur?: string; regard?: number; coiffure?: React.ReactNode}> = ({humeur, couleur, regard = 0, coiffure}) => {
  const encre = useEncre();
  const f = useCurrentFrame();
  const c = couleur ?? encre;
  const h = HUMEURS[humeur];
  const cligne = f % 97 < 4 && !h.ferme;
  const trait = {fill: 'none', stroke: c, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <g>
      <path d={rond(0, 0, 62)} {...trait} strokeWidth={9} fill={MUR} />
      <g transform={`translate(${regard * 12} 0)`}>
        {h.ferme || cligne ? <path d="M -32 -4 Q -23 5 -14 -4 M 14 -4 Q 23 5 32 -4" {...trait} /> : <g fill={c}><circle cx={-23} cy={-6} r={h.oeil} /><circle cx={23} cy={-6} r={h.oeil} /></g>}
        <path d={`${h.sG} ${h.sD}`} {...trait} />
        <path d={h.bouche} {...trait} />
      </g>
      {coiffure}
    </g>
  );
};

const dir = (deg: number, l: number): [number, number] => [Math.sin((deg * Math.PI) / 180) * l, Math.cos((deg * Math.PI) / 180) * l];

/** Bonhomme bâton à la craie. (x, y) = pieds au sol ; hauteur à l'échelle 1 ≈ 560 px. */
export const BonhommeCraie: React.FC<{x: number; y: number; e?: number; cles?: ClesPose; pose?: string | Pose; humeur?: Humeur; couleur?: string; marche?: number; regard?: number; coiffure?: React.ReactNode; saute?: number}> = ({x, y, e = 1, cles, pose = 'debout', humeur = 'neutre', couleur, marche = 0, regard = 0, coiffure, saute = 0}) => {
  const f = useCurrentFrame();
  let p = cles ? poseA(cles, f, 0.28) : typeof pose === 'string' ? POSES[pose] ?? POSES.debout : pose;
  if (marche) {
    const s = Math.sin((f / marche) * Math.PI);
    p = {...p, jambeG: [30 * s, -Math.max(0, -28 * s)], jambeD: [-30 * s, -Math.max(0, 28 * s)]};
  }
  const souffle = Math.sin(f / 14 + x) * 3;
  const c = couleur ?? CRAIE;
  const HAN = -232, EPA = -400 + souffle;
  const membre = (ox: number, oy: number, a: [number, number], l1: number, l2: number) => {
    const [x1, y1] = dir(a[0], l1), [x2, y2] = dir(a[0] + a[1], l2);
    return `M ${ox} ${oy} Q ${ox + x1} ${oy + y1} ${ox + x1 + x2} ${oy + y1 + y2}`;
  };
  return (
    <g transform={`translate(${x} ${y - saute}) scale(${e})`} fill="none" stroke={c} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round">
      <path d={membre(0, HAN, p.jambeG, 118, 116)} />
      <path d={membre(0, HAN, p.jambeD, 118, 116)} />
      <path d={`M 0 ${HAN} Q 6 ${(HAN + EPA) / 2} 0 ${EPA - 28}`} />
      <path d={membre(0, EPA, p.brasG, 92, 92)} />
      <path d={membre(0, EPA, p.brasD, 92, 92)} />
      <g transform={`translate(0 ${EPA - 88}) rotate(${Math.sin(f / 19 + x) * 3})`} stroke="none">
        <TeteCraie humeur={humeur} couleur={c} regard={regard} coiffure={coiffure} />
      </g>
    </g>
  );
};
