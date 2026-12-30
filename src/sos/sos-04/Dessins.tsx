import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {TON, TraitCraie as T} from '../CraieTableau';
import {Mot} from '../sos-02/Dessins';
import {G} from '../sos-03/Dessins';

/* Dessins à la craie de sos#4 : l'enveloppe, la vitrine et ce qu'il y a (ou pas) derrière. */
type P = {x: number; y: number; e?: number; d?: number; rot?: number; children?: React.ReactNode};
export const FOND = '#17352d';

/** Enveloppe déjà dessinée (ou tracée à partir de d), 240 x 160 */
export const Enveloppe: React.FC<P & {c?: keyof typeof TON; o?: number}> = ({x, y, e, rot, d = -99, c = 'jaune', o = 1}) => (
  <g opacity={o}><G x={x} y={y} e={e} rot={rot}><path d="M-120-80H120V80H-120Z" fill={FOND} /><T d="M-120-80H120V80H-120ZM-120-80L0 16L120-80M-120 80L-34-8M120 80L34-8" debut={d} duree={8} c={c} ep={11} /></G></g>
);
/** Pluie d'enveloppes : n arrivent une à une en grille */
export const Tas: React.FC<{n: number; cadence: number; d?: number}> = ({n, cadence, d = 0}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}, (_, i) => { const p = prog(f, d + i * cadence, 5, Easing.out(Easing.back(1.8))); return p > 0 ? <Enveloppe key={i} x={122 + (i % 8) * 104} y={800 + Math.floor(i / 8) * 104 - 60 * (1 - p)} e={0.36 * p} rot={((i * 37) % 17) - 8} /> : null; })}</>;
};
/** Vitrine de face : store, croissants, étincelles */
export const Vitrine: React.FC<P & {brille?: boolean}> = ({x, y, e, d = 0, brille}) => {
  const f = useCurrentFrame();
  return (
    <G x={x} y={y} e={e}>
      <T d="M-330-250H330L370-110H-370Z" debut={d} duree={7} ep={11} /><T d="M-370-110Q-333-50-296-110Q-259-50-222-110Q-185-50-148-110Q-111-50-74-110Q-37-50 0-110Q37-50 74-110Q111-50 148-110Q185-50 222-110Q259-50 296-110Q333-50 370-110" debut={d + 3} duree={8} c="rouge" ep={11} />
      <T d="M-330-70V290H330V-70M-280-20H280V210H-280Z" debut={d + 5} duree={9} ep={11} />
      {[-170, 0, 170].map((q, i) => <G key={q} x={q} y={120} e={0.72}><T d="M-100 34C-96-40-46-78 0-78S96-40 100 34C104 52 84 58 74 42C56 6 28-8 0-8S-56 6-74 42C-84 58-104 52-100 34ZM-66-46L-44-2M-24-72L-16-10M24-72L16-10M66-46L44-2" debut={d + 8 + i * 2} duree={8} c="jaune" ep={12} /></G>)}
      {brille && [[-300, -330], [330, -300], [-390, 60], [395, 120], [40, -350]].map(([a, b], i) => { const k = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.7); return <path key={i} transform={`translate(${a} ${b}) scale(${0.5 + 0.7 * k})`} d="M0-52Q6-8 48 0Q6 8 0 52Q-6 8-48 0Q-6-8 0-52Z" fill={TON.jaune} opacity={f > d + 10 ? 0.4 + 0.6 * k : 0} />; })}
    </G>
  );
};
/** La même vitrine vue de derrière : un décor tenu par des bâtons. Personne, un courant d'air */
export const Decor: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame();
  const b = ((f * 9) % 900) - 450;
  return (
    <G x={x} y={y} e={e}>
      <T d="M-330 290V-250H330V290M-330-60H330M-330 110H330M-330-250L330-60M330-250L-330-60" debut={d} duree={9} ep={11} />
      <T d="M-200 60L-330 380M200 60L330 380M-430 380H430" debut={d + 5} duree={7} c="jaune" ep={14} />
      <T d="M330-250C270-220 230-200 200-250M330-160C240-170 190-190 150-250" debut={d + 9} duree={6} ep={6} />
      <g transform={`translate(${b} ${330 - 26 * Math.abs(Math.sin(f / 5))}) rotate(${f * 11})`} opacity={0.9}><path d="M-44 0A44 44 0 1 0 44 0A44 44 0 1 0-44 0M-40-18Q0 20 38-22M-38 24Q-6-26 34 26M0-44Q-30 0 6 44" fill="none" stroke={TON.blanc} strokeWidth={7} /></g>
    </G>
  );
};
/** La vendeuse, tout sourire */
export const Vendeuse: React.FC<P & {bras: number}> = ({x, y, e, d = 0, bras}) => (
  <G x={x} y={y} e={e}>
    <T d="M0-72A72 72 0 1 0 1-72M-72-14C-84-110 84-110 72-14M-34-98A36 36 0 1 1 34-98" debut={d} duree={7} ep={9} />
    <T d="M-42-8Q-28-26-14-8M14-8Q28-26 42-8M-36 18Q0 70 36 18Z" debut={d + 5} duree={4} ep={10} /><T d="M-56 14L-46 22M56 14L46 22" debut={d + 7} duree={2} c="rouge" ep={9} />
    <T d="M-40 74C-92 92-104 140-106 250H106C104 140 92 92 40 74M-56 86V250M56 86V250M-56 140H56" debut={d + 5} duree={7} ep={9} />
    <path d={`M98 130Q${160 + 20 * bras} ${170 - 90 * bras} ${200 + 16 * bras} ${150 - 100 * bras}`} fill="none" stroke={TON.blanc} strokeWidth={11} strokeLinecap="round" />
  </G>
);
export const Corbeille: React.FC<P> = ({x, y, e, d = 0}) => <G x={x} y={y} e={e}><T d="M-100-120H100L74 130H-74ZM-116-120H116M-46-90L-34 104M0-90V104M46-90L34 104" debut={d} duree={8} ep={11} /></G>;
/** Boulette de papier qui suit une cloche entre deux points */
export const Boulette: React.FC<{a: [number, number]; b: [number, number]; h: number; debut: number; duree: number; r?: number}> = ({a, b, h, debut, duree, r = 46}) => {
  const f = useCurrentFrame(), p = clamp((f - debut) / duree);
  return p > 0 && p < 1 ? <g transform={`translate(${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p - h * 4 * p * (1 - p)}) rotate(${p * 540}) scale(${r / 46})`}><path d="M-44-8L-20-42L16-38L44-12L38 28L4 44L-34 30ZM-20-42L-4 0L38 28M44-12L-4 0L-34 30M-4 0L4 44" fill={FOND} stroke={TON.jaune} strokeWidth={9} strokeLinejoin="round" /></g> : null;
};
export const Classeur: React.FC<P> = ({x, y, e, d = 0}) => <G x={x} y={y} e={e}><T d="M-130-170H130V170H-130ZM-130-56H130M-130 57H130M-36-112H36M-36 0H36M-36 113H36" debut={d} duree={9} ep={12} /></G>;
/** Portable : cassé (croix, pansement) ou menteur (nez qui pousse) */
export const Ecran: React.FC<P & {type: 'casse' | 'menteur'; nez?: number}> = ({x, y, e, d = 0, type, nez = 0}) => {
  const f = useCurrentFrame();
  const on = f > d + 9, l = 30 + 330 * nez;
  return (
    <G x={x} y={y} e={e} rot={type === 'casse' ? 1.6 * Math.sin(f / 3) : 0}>
      <T d="M-240-170H240V150H-240ZM-240 150L-310 236H310L240 150M-70 208H70" debut={d} duree={9} ep={11} />
      {type === 'casse' ? <><T d="M-116-86L-56-26M-56-86L-116-26M56-86L116-26M116-86L56-26" debut={d + 5} duree={5} c="rouge" ep={14} /><T d="M-60 84Q0 30 60 84" debut={d + 9} duree={3} ep={12} /><T d="M240-60L170-90L190-130L120-170" debut={d + 7} duree={5} c="rouge" ep={9} /></> : <>
        <T d="M-122-56Q-90-92-58-56M58-56Q90-92 122-56" debut={d + 5} duree={4} ep={13} /><T d="M-90 60Q0 146 90 60" debut={d + 8} duree={4} ep={13} />
        {on && <><path d={`M0-26L${l} ${-26 - l * 0.12}Q${l + 26} ${-4 - l * 0.12} ${l} ${16 - l * 0.12}L0 22Z`} fill={FOND} stroke={TON.jaune} strokeWidth={12} strokeLinejoin="round" />{nez > 0.75 && <path d={`M${l - 20} ${-30 - l * 0.12}q-6-46 26-60q18 34-20 58`} fill="none" stroke={TON.vert} strokeWidth={10} />}</>}
      </>}
    </G>
  );
};
export const Pansement: React.FC<P> = ({x, y, e, rot, d = 0}) => { const p = prog(useCurrentFrame(), d, 5, Easing.out(Easing.back(2))); return p > 0 ? <G x={x} y={y} e={(e ?? 1) * p} rot={rot}><path d="M-120-36H120Q152-36 152 0T120 36H-120Q-152 36-152 0T-120-36Z" fill={FOND} stroke={TON.vert} strokeWidth={13} /><path d="M-44-36V36M44-36V36M-14-10V-9M14-10V-9M-14 12V13M14 12V13" stroke={TON.vert} strokeWidth={12} strokeLinecap="round" /></G> : null; };

/** Boîte du schéma */
export const Boite: React.FC<{x: number; y: number; l: number; h: number; t: string; s: string; c: 'jaune' | 'vert' | 'blanc'; d: number; taille?: number}> = ({x, y, l, h, t, s, c, d, taille = 88}) => <><T d={`M${x - l / 2} ${y - h / 2}H${x + l / 2}V${y + h / 2}H${x - l / 2}Z`} debut={d} duree={8} c={c} ep={11} /><Mot x={x} y={y + 4} t={t} taille={taille} d={d + 3} c={c} /><Mot x={x} y={y + 74} t={s} taille={52} d={d + 7} /></>;
