import React from 'react';
import {useCurrentFrame} from 'remotion';
import {TraitCraie as T} from '../CraieTableau';

/* Dessins à la craie de sos#1. Chaque dessin est centré sur (0,0) et se trace à partir de l'image d. */
type P = {x: number; y: number; e?: number; d?: number; children?: React.ReactNode};
const G: React.FC<P & {rot?: number}> = ({x, y, e = 1, rot = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>{children}</g>;

export const CroissantCraie: React.FC<P & {rot?: number; c?: 'jaune' | 'blanc'}> = ({x, y, e, rot, d = -99, c = 'jaune'}) => (
  <G x={x} y={y} e={e} rot={rot}>
    <T d="M-100 34C-96-40-46-78 0-78S96-40 100 34C104 52 84 58 74 42C56 6 28-8 0-8S-56 6-74 42C-84 58-104 52-100 34Z" debut={d} duree={12} c={c} ep={9} />
    <T d="M-66-46L-44-2M-24-72L-16-10M24-72L16-10M66-46L44-2" debut={d + 9} duree={7} c={c} ep={7} />
  </G>
);

export const Nadia: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame();
  return (
    <G x={x} y={y} e={e} rot={1.4 * Math.sin(f / 9)}>
      <T d="M-110-60C-112 80-60 142 0 142S112 80 110-60" debut={d} duree={8} ep={9} />
      <T d="M-122-62H122V-118H-122ZM-112-118C-190-160-160-270-78-252C-50-312 50-312 78-252C160-270 190-160 112-118" debut={d + 4} duree={12} ep={9} />
      <T d="M-118-58C-160 0-128 40-150 88M118-58C160 0 128 40 150 88M-104-40C-128 10-112 40-124 66M104-40C128 10 112 40 124 66" debut={d + 10} duree={9} ep={8} />
      <T d="M-70-2Q-46-34-22-2M22-2Q46-34 70-2M-76-44Q-46-62-20-46M20-46Q46-62 76-44" debut={d + 13} duree={7} ep={9} />
      <T d="M2 8L-10 40H8M-46 70Q0 122 46 70Z" debut={d + 17} duree={7} ep={9} />
      <T d="M-84 38L-70 50M-94 48L-82 58M84 38L70 50M94 48L82 58" debut={d + 20} duree={5} c="rouge" ep={7} />
      <T d="M-62 128V158C-160 176-206 230-214 330M62 128V158C160 176 206 230 214 330" debut={d + 19} duree={9} ep={9} />
      <T d="M-76 172V330M76 172V330M-76 222H76M-40 270H40V320H-40Z" debut={d + 23} duree={9} ep={7} />
    </G>
  );
};

export const Boutique: React.FC<P> = ({x, y, e, d = 0}) => (
  <G x={x} y={y} e={e}>
    <T d="M-300-130H300L340-10H-340Z" debut={d} duree={8} ep={9} />
    <T d="M-340-10Q-306 44-272-10Q-238 44-204-10Q-170 44-136-10Q-102 44-68-10Q-34 44 0-10Q34 44 68-10Q102 44 136-10Q170 44 204-10Q238 44 272-10Q306 44 340-10" debut={d + 5} duree={9} c="rouge" ep={9} />
    <T d="M-180-130L-204-10M-60-130L-68-10M60-130L68-10M180-130L204-10" debut={d + 7} duree={6} c="rouge" ep={7} />
    <T d="M-310 20V330H310V20M90 330V80H230V330M200 205V225" debut={d + 9} duree={10} ep={9} />
    <T d="M-260 80H40V250H-260ZM-260 200H40" debut={d + 12} duree={8} ep={8} />
    <CroissantCraie x={-190} y={160} e={0.52} d={d + 16} />
    <CroissantCraie x={-60} y={160} e={0.52} d={d + 19} rot={8} />
    <T d="M-236 238Q-190 190-144 238ZM-86 238Q-40 190 6 238Z" debut={d + 21} duree={6} c="jaune" ep={7} />
  </G>
);

const Client: React.FC<P & {k: number}> = ({x, y, e, d = 0, k}) => (
  <G x={x} y={y} e={e}>
    <T d="M0-72A72 72 0 1 0 1-72" debut={d} duree={7} ep={9} />
    <T d={k === 0 ? 'M-74-20C-70-96 60-110 76-24M-30-84L-46-118M8-94L6-128' : k === 1 ? 'M-78 10C-110-90-40-112 0-100S110-90 78 10' : 'M-84-32H84M-52-34C-50-100 50-100 52-34'} debut={d + 4} duree={6} ep={9} />
    <T d="M-28-10V2M28-10V2M-26 40Q0 16 26 40" debut={d + 6} duree={5} ep={9} />
    <T d="M-40 74C-92 92-104 140-106 200M40 74C92 92 104 140 106 200" debut={d + 7} duree={6} ep={9} />
  </G>
);
export const File: React.FC<P> = ({x, y, e, d = 0}) => <G x={x} y={y} e={e}>{[-260, 0, 260].map((q, i) => <Client key={i} x={q} y={i === 1 ? -14 : 0} d={d + i * 4} k={i} />)}</G>;

/** Le portable qui parle : ton site t'a déjà tout dit */
export const PortableParle: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame() - d;
  const o = 14 + 20 * Math.abs(Math.sin(f / 2.6));
  return (
    <G x={x} y={y} e={e}>
      <T d="M-240-170H240V150H-240Z" debut={d} duree={8} ep={10} />
      <T d="M-240 150L-310 236H310L240 150M-70 208H70" debut={d + 5} duree={7} ep={10} />
      <T d="M-90-60V-22M90-60V-22M-130-104L-60-90M130-104L60-90" debut={d + 9} duree={5} ep={12} />
      {f > 12 && <path d={`M-56 50Q0 ${50 - o * 0.4} 56 50Q0 ${50 + o * 1.7}-56 50Z`} fill="none" stroke="#f4f1e6" strokeWidth={10} />}
      <T d="M150-250C40-262 30-420 190-430C360-446 420-300 300-262L230-250L190-196L196-250Z" debut={d + 14} duree={9} c="rouge" ep={10} />
      <T d="M214-396V-318M214-290V-286" debut={d + 22} duree={4} c="rouge" ep={20} />
    </G>
  );
};

/** La porte « Console » que personne n'ouvre */
export const Porte: React.FC<P & {ouvre: number}> = ({x, y, e, d = 0, ouvre}) => {
  const f = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (f - ouvre) / 9));
  const k = 1 - 0.72 * (1 - (1 - p) ** 3);
  return (
    <G x={x} y={y} e={e}>
      <T d="M-212 380V-330H212V380M-262 380H262" debut={d} duree={9} ep={12} />
      {p > 0 && <><path d="M-190 374V-308H190V374Z" fill="#ff8372" opacity={0.5 * p} /><T d="M20-60V-12M110-60V-12M10 70Q66 10 122 70" debut={ouvre + 5} duree={6} c="jaune" ep={14} /><T d="M-10-190H140M-10-130H140M-10 170H140M-10 230H90" debut={ouvre + 3} duree={8} c="rouge" ep={13} /></>}
      <g transform={`translate(-190 0) scale(${k} 1) skewY(${p * 9})`}>
        {p > 0 && <path d="M0 374V-308H380V374Z" fill="#1d3b33" />}
        <T d="M0 374V-308H380V374ZM50-90V-20M50 70H330V320H50ZM50-20H330V-90" debut={d + 5} duree={11} ep={10} />
        <T d="M338 22A16 16 0 1 0 339 22" debut={d + 13} duree={4} c="jaune" ep={12} />
        {p === 0 && <T d="M380-308C330-262 290-256 226-308M380-190C312-220 262-240 226-308M380-308L262-190M380-308L300-170M380-308L230-240" debut={d + 14} duree={9} ep={5} />}
      </g>
    </G>
  );
};

/** Boîte « produit » : pleine ou vide, avec une mouche qui s'en va */
export const Boite: React.FC<P & {vide?: number}> = ({x, y, e, d = 0, vide = 0}) => {
  const f = useCurrentFrame();
  const m = Math.max(0, f - d - vide);
  return (
    <G x={x} y={y} e={e}>
      <T d="M-200-40L0 24L200-40V150L0 224L-200 150ZM0 24V224" debut={d} duree={9} ep={11} />
      <T d="M-200-40L-286-120L-84-160L0-100M200-40L286-120L84-160L0-100L-200-40M0-100L200-40" debut={d + 5} duree={9} ep={11} />
      {f > d + vide && <g transform={`translate(${30 + 70 * Math.sin(m / 7)} ${-150 - Math.min(150, m * 3.4)}) rotate(${20 * Math.sin(m / 5)})`}><path d="M-16 0A16 11 0 1 0 16 0A16 11 0 1 0-16 0M-4-8Q-30-40-34-14Q-22-4-4-8M4-8Q30-40 34-14Q22-4 4-8" fill="none" stroke="#f4f1e6" strokeWidth={6} /></g>}
      {f > d + vide && <path d={`M10-120Q${60 + 20 * Math.sin(m / 9)}-160 20-${190 + Math.min(110, m * 2.4)}`} fill="none" stroke="#f4f1e6" strokeWidth={5} strokeDasharray="6 18" strokeLinecap="round" opacity={0.7} />}
    </G>
  );
};
