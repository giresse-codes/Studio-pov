import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, couleur as resoudreCouleur, H, halo, SOL_Y, W} from '../style';
import {prog, useT} from './anim';
import {SurSol} from './Scene';

/* Éléments communs de l'édition Christmas (finance/christmas.md). */

/** Flocons très légers qui tombent lentement, en arrière-plan uniquement (15-20 %). */
export const Flocons: React.FC<{n?: number}> = ({n = 38}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const vitesse = 22 + random(`v${i}`) * 30; // px/s
        const taille = 3 + random(`s${i}`) * 4;
        const x0 = random(`x${i}`) * W;
        const y = ((random(`y${i}`) * (SOL_Y + 100) + t * vitesse) % (SOL_Y + 100)) - 50;
        const x = x0 + Math.sin(t * 0.6 + i) * 18;
        const op = (0.15 + random(`o${i}`) * 0.05) * interpolate(y, [SOL_Y - 120, SOL_Y], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: taille, height: taille, borderRadius: '50%', background: C.blanc, opacity: op, filter: 'blur(0.6px)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** Badge « JOUR N/31 », petit, monospace, en haut à droite. */
export const BadgeJour: React.FC<{jour: number}> = ({jour}) => {
  const t = useT();
  return (
    <div
      style={{
        position: 'absolute',
        right: 44,
        top: 150,
        padding: '8px 14px',
        border: `2px solid ${C.or}`,
        borderRadius: 10,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 800,
        fontSize: 24,
        letterSpacing: '0.14em',
        color: C.texte,
        boxShadow: `0 0 10px ${C.or}55`,
        opacity: prog(t, 0, 0.3),
      }}
    >
      JOUR {jour}/31
    </div>
  );
};

/**
 * Hook affiché EN ENTIER dès la première demi-seconde (exception au mot à mot),
 * même style que le texte ; il s'efface quand la voix passe à la phrase suivante.
 */
export const HookPlein: React.FC<{lignes: Array<Array<[string, string?]>>; fin: number}> = ({lignes, fin}) => {
  const t = useT();
  if (t > fin + 0.05) return null;
  const op = interpolate(t, [0, 0.25, fin - 0.3, fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        width: W - 120,
        top: H * 0.135,
        opacity: op,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 800,
        fontSize: 35,
        letterSpacing: '0.19em',
        textTransform: 'uppercase',
        lineHeight: '78px',
        textAlign: 'center',
        color: C.texte,
      }}
    >
      {lignes.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>
          {l.map(([mot, c], k) => (
            <span key={k} style={{color: c ? resoudreCouleur(c) : C.texte}}>
              {k > 0 ? ' ' : ''}
              {mot}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

/**
 * Calendrier de l'Avent néon : grille de 31 cases à contour or, posée au sol.
 * `ouverture(i)` (0 → 1) ouvre la case i+1 avec un halo doré ; `scintille` fait briller une case.
 */
export const CalendrierAvent: React.FC<{
  x: number;
  largeur: number;
  a: number;
  ouverture?: (i: number, t: number) => number;
  scintille?: number;
  allumees?: (i: number, t: number) => number;
  y?: number;
}> = ({x, largeur, a, ouverture, scintille, allumees, y = 0}) => {
  const t = useT();
  const cols = 7;
  const rangs = 5;
  const pas = largeur / cols;
  const hauteur = pas * rangs + pas * 0.5;
  const vu = prog(t, a, 0.5);
  return (
    <SurSol x={x} largeur={largeur + 20} hauteur={hauteur + 20} y={y}>
      <div style={{position: 'absolute', inset: 10, opacity: vu}}>
        <div style={{position: 'absolute', inset: 0, border: `4px solid ${C.or}`, borderRadius: 16, background: `${C.or}0d`, filter: halo(C.or, 0.6)}} />
        {Array.from({length: 31}).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const o = ouverture ? ouverture(i, t) : 0;
          const al = allumees ? allumees(i, t) : 0;
          const sc = scintille === i ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
          const lum = Math.max(o, al, sc);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: c * pas + pas * 0.12,
                top: pas * 0.25 + r * pas + pas * 0.12,
                width: pas * 0.76,
                height: pas * 0.76,
                borderRadius: 8,
                border: `2px solid ${lum > 0.05 ? C.or : `${C.or}88`}`,
                background: `${C.or}${Math.round((o > 0 ? 0.25 + 0.6 * o : lum * 0.3) * 255).toString(16).padStart(2, '0')}`,
                boxShadow: lum > 0.05 ? `0 0 ${18 * lum + 20 * o}px ${C.or}` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 800,
                fontSize: pas * 0.28,
                color: o > 0.5 ? '#1A1206' : lum > 0.5 ? C.texte : `${C.or}cc`,
                transform: o > 0 ? `perspective(300px) rotateY(${-o * 35}deg)` : undefined,
                transformOrigin: 'left center',
              }}
            >
              {i + 1}
            </div>
          );
        })}
      </div>
    </SurSol>
  );
};
