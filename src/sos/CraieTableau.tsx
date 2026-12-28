import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp, rand} from '../lib/anim';
import {MONO} from '../lib/fonts';

/* Écriture à la craie en 2D (ardoise parallèle à l'écran, ou posée avec <Surface>). */

export const TON = {blanc: '#f4f1e6', jaune: '#ffd75e', rouge: '#ff8372', vert: '#8fe39b'};
export type Bout = {t: string; c?: keyof typeof TON};
export type Ligne = {x: number; y: number; taille: number; bouts: Bout[]; debut?: number; duree?: number; ancre?: 'droite'};
export const LARG = 0.6;

/** Grain de craie : bords mangés, matière irrégulière. Fixe d'une image à l'autre (rien ne grouille). */
export const FiltreCraie: React.FC<{id?: string; force?: number}> = ({id = 'craie', force = 3.2}) => (
  <filter id={id} x="-3%" y="-20%" width="106%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" result="b" />
    <feDisplacementMap in="SourceGraphic" in2="b" scale={force} xChannelSelector="R" yChannelSelector="G" result="d" />
    <feTurbulence type="fractalNoise" baseFrequency="0.2 0.34" numOctaves="4" seed="9" result="g" />
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -6.5 4.55" result="m" />
    <feComposite in="d" in2="m" operator="in" result="net" />
    <feGaussianBlur in="d" stdDeviation="5" result="halo" />
    <feComponentTransfer in="halo" result="h2"><feFuncA type="linear" slope="0.2" /></feComponentTransfer>
    <feMerge><feMergeNode in="h2" /><feMergeNode in="net" /></feMerge>
  </filter>
);

export const Tableau: React.FC<{lignes: Ligne[]; l: number; h: number; children?: React.ReactNode; filtre?: string; force?: number}> = ({lignes, l, h, children, filtre = 'craie', force}) => {
  const f = useCurrentFrame();
  return (
    <svg width={l} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs><FiltreCraie id={filtre} force={force} /></defs>
      <g filter={`url(#${filtre})`}>
        {lignes.map((L, i) => {
          const n = L.bouts.reduce((a, b) => a + b.t.length, 0);
          const vus = L.debut === undefined ? n : Math.floor(clamp((f - L.debut) / (L.duree ?? 20)) * n);
          const x0 = L.ancre === 'droite' ? L.x - n * L.taille * LARG : L.x;
          let k = 0;
          return (
            <g key={i}>
              {L.bouts.map((b, j) => {
                const deb = k;
                k += b.t.length;
                return [...b.t].map((ch, m) =>
                  deb + m >= vus || ch === ' ' ? null : (
                    <text key={`${j}-${m}`} x={x0 + (deb + m) * L.taille * LARG} y={L.y + (rand(i * 31 + deb + m) - 0.5) * L.taille * 0.05} fontFamily={MONO} fontWeight={700} fontSize={L.taille} fill={TON[b.c ?? 'blanc']} stroke={TON[b.c ?? 'blanc']} strokeWidth={L.taille * 0.034} strokeLinejoin="round">
                      {ch}
                    </text>
                  ),
                );
              })}
            </g>
          );
        })}
        {children}
      </g>
    </svg>
  );
};

/** Trait à main levée qui se trace (longueur normalisée) */
export const TraitCraie: React.FC<{d: string; debut?: number; duree?: number; c?: keyof typeof TON; ep?: number}> = ({d, debut = -999, duree = 12, c = 'blanc', ep = 6}) => {
  const f = useCurrentFrame();
  const p = clamp((f - debut) / duree);
  if (p <= 0) return null;
  return <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={TON[c]} strokeWidth={ep} strokeLinecap="round" strokeLinejoin="round" />;
};
