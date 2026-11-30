import React from 'react';
import {mix, rnd} from '../lib/anim';
import {LumiereNuit} from './communs';

/**
 * Décor « canal » (Mode Survie) : route de campagne la nuit sous la pluie, canal en contrebas.
 * Monde 2400 x 1920. Route (pieds) à SOL_ROUTE, surface de l'eau à SURFACE_EAU.
 */
export const CANAL = {largeur: 2400, hauteur: 1920};
export const SOL_ROUTE = 1100;
export const SURFACE_EAU = 1260;
export const BORD_CANAL = 980; // x du mur du canal (côté route)

/** Voiture vue de profil, en coupe (on voit l'intérieur). Origine : sol, centre. */
export const VoitureCoupe: React.FC<{
  eau?: number; // 0..1 niveau d'eau dans l'habitacle
  vitre?: number; // 0 fermée → 1 ouverte (vitre conducteur)
  ceinture?: boolean;
  phares?: boolean;
  frame: number;
  children?: React.ReactNode; // conducteur (repère : siège)
}> = ({eau = 0, vitre = 0, ceinture = true, phares = true, frame, children}) => {
  const corps = '#c0392b';
  const corpsOmbre = '#922b21';
  const solH = -80; // plancher
  const toit = -470;
  const niveau = solH - eau * (solH - toit + 20);
  return (
    <g>
      {/* phares */}
      {phares && <path d="M450,-170 L1100,-260 L1100,-60 L450,-140 Z" fill="#fff6c8" opacity={0.18} />}
      {/* carrosserie arrière et avant */}
      <path d="M-460,-90 Q-470,-250 -380,-270 L-290,-270 L-260,-470 L250,-470 L330,-270 L420,-262 Q470,-250 470,-150 L470,-90 Z" fill={corps} />
      {/* habitacle en coupe */}
      <path d="M-250,-460 L240,-460 L310,-280 L310,-90 L-250,-90 Z" fill="#2a2f3e" />
      <path d="M-250,-460 L240,-460 L310,-280 L310,-90 L-250,-90 Z" fill="none" stroke={corpsOmbre} strokeWidth={14} />
      {/* sièges, volant, tableau de bord */}
      <path d="M-200,-90 L-200,-140 L-40,-140 L-40,-90 Z" fill="#4a3a3a" />
      <path d="M-60,-140 L-90,-380 L-40,-390 L-10,-140 Z" fill="#5a4646" />
      <path d="M180,-260 L300,-280 L300,-200 L200,-190 Z" fill="#1b1c25" />
      <g transform="translate(160,-250) rotate(-20)">
        <ellipse cx={0} cy={0} rx={14} ry={60} fill="none" stroke="#111" strokeWidth={12} />
      </g>
      {children}
      {/* ceinture */}
      {ceinture && <path d="M-110,-290 L-10,-170" stroke="#9aa3b5" strokeWidth={10} strokeLinecap="round" />}
      {/* eau dans l'habitacle */}
      {eau > 0 && (
        <g>
          <clipPath id="habitacle"><path d="M-250,-460 L240,-460 L310,-280 L310,-90 L-250,-90 Z" /></clipPath>
          <rect x={-260} y={niveau} width={600} height={solH - niveau + 20} fill="#2a6f8a" opacity={0.6} clipPath="url(#habitacle)" />
          <path d={`M-260,${niveau} ${Array.from({length: 12}).map((_, i) => `q25,${i % 2 ? 8 : -8} 50,0`).join(' ')}`} stroke="#bfe8ff" strokeWidth={4} fill="none" opacity={0.7}
            transform={`translate(${-(frame * 2) % 100},0)`} clipPath="url(#habitacle)" />
        </g>
      )}
      {/* vitre conducteur (descend quand on l'ouvre) */}
      <clipPath id="cadre-vitre"><path d="M40,-450 L235,-450 L300,-285 L40,-285 Z" /></clipPath>
      <g clipPath="url(#cadre-vitre)">
        <rect x={40} y={-450 + vitre * 170} width={270} height={170} fill="#bfe8ff" opacity={0.25} />
        <path d={`M80,${-440 + vitre * 170} L120,${-440 + vitre * 170} L70,${-360 + vitre * 170} Z`} fill="#fff" opacity={0.25} />
      </g>
      <path d="M40,-460 L40,-90" stroke={corpsOmbre} strokeWidth={10} />
      {/* bas de caisse, roues */}
      <rect x={-470} y={-100} width={940} height={30} rx={12} fill={corpsOmbre} />
      {[-300, 300].map((x) => (
        <g key={x} transform={`translate(${x},-60)`}>
          <circle r={70} fill="#1b1c25" />
          <circle r={34} fill="#9aa3b5" />
        </g>
      ))}
      <rect x={430} y={-200} width={40} height={30} rx={8} fill="#fff6c8" />
      <rect x={-470} y={-200} width={30} height={30} rx={6} fill="#ff4757" />
    </g>
  );
};

type Props = {
  frame: number;
  voiture?: React.ReactNode; // voiture placée (repère monde)
  personnages?: React.ReactNode; // hors voiture (repère monde)
  eclaboussure?: number; // 0..1
  sousLEau?: React.ReactNode;
};

export const Canal: React.FC<Props> = ({frame, voiture, personnages, eclaboussure = 0, sousLEau}) => (
  <svg width={2400} height={1920} viewBox="0 0 2400 1920" style={{display: 'block'}}>
    <defs>
      <linearGradient id="ciel-canal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#05070f" />
        <stop offset="1" stopColor="#1a2440" />
      </linearGradient>
      <linearGradient id="eau-canal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1d3f52" />
        <stop offset="1" stopColor="#050c14" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={2400} height={1920} fill="url(#ciel-canal)" />
    {/* arbres et champs au loin */}
    <path d="M0,980 Q400,900 800,960 Q1300,1020 1800,940 Q2100,900 2400,960 L2400,1300 L0,1300 Z" fill="#0b1220" />
    {Array.from({length: 20}).map((_, i) => (
      <ellipse key={i} cx={i * 130 + rnd(i) * 60} cy={950 + rnd(i + 3) * 40} rx={60 + rnd(i * 2) * 30} ry={80 + rnd(i * 4) * 30} fill="#0e1828" />
    ))}
    {/* lampadaire */}
    <g transform="translate(260,0)">
      <rect x={-8} y={560} width={16} height={SOL_ROUTE - 560} fill="#2d2d3a" />
      <path d="M0,560 Q0,520 60,520 L110,520" stroke="#2d2d3a" strokeWidth={12} fill="none" />
      <rect x={90} y={512} width={60} height={20} rx={6} fill="#ffe08a" />
      <path d="M100,530 L-40,1100 L320,1100 L140,530 Z" fill="#ffe08a" opacity={0.12} />
    </g>
    {/* route + talus */}
    <rect x={0} y={SOL_ROUTE} width={BORD_CANAL} height={60} fill="#2a2d36" />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={40 + i * 160} y={SOL_ROUTE + 24} width={80} height={10} fill="#e8e8ee" opacity={0.6} />)}
    <rect x={0} y={SOL_ROUTE + 60} width={BORD_CANAL} height={900} fill="#1a1410" />
    {/* glissière (cassée près du bord) */}
    <rect x={40} y={SOL_ROUTE - 70} width={700} height={18} rx={4} fill="#9aa3b5" />
    {[80, 280, 480, 680].map((x) => <rect key={x} x={x} y={SOL_ROUTE - 70} width={12} height={70} fill="#6a7080" />)}
    {/* mur du canal + échelle */}
    <rect x={BORD_CANAL - 30} y={SOL_ROUTE} width={40} height={900} fill="#3a3f4a" />
    {Array.from({length: 10}).map((_, i) => <line key={i} x1={BORD_CANAL - 30} x2={BORD_CANAL + 10} y1={SOL_ROUTE + 30 + i * 80} y2={SOL_ROUTE + 30 + i * 80} stroke="#2a2d36" strokeWidth={4} />)}
    <g>
      <rect x={BORD_CANAL + 14} y={SOL_ROUTE - 40} width={8} height={420} fill="#c9cfdb" />
      <rect x={BORD_CANAL + 70} y={SOL_ROUTE - 40} width={8} height={420} fill="#c9cfdb" />
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={BORD_CANAL + 14} y={SOL_ROUTE - 20 + i * 60} width={64} height={6} fill="#c9cfdb" />)}
    </g>
    {/* eau */}
    <rect x={BORD_CANAL + 10} y={SURFACE_EAU} width={2400} height={700} fill="url(#eau-canal)" />
    {sousLEau}
    {voiture}
    {/* surface et vaguelettes (devant la voiture) */}
    <rect x={BORD_CANAL + 10} y={SURFACE_EAU} width={2400} height={700} fill="#1d3f52" opacity={0.45} />
    <path d={`M${BORD_CANAL + 10},${SURFACE_EAU} ${Array.from({length: 30}).map((_, i) => `q25,${i % 2 ? 10 : -10} 50,0`).join(' ')}`} stroke="#6fa8c9" strokeWidth={5} fill="none"
      transform={`translate(${-(frame * 1.5) % 100},0)`} />
    {eclaboussure > 0 && Array.from({length: 18}).map((_, i) => {
      const a = (i / 18) * Math.PI;
      const d = eclaboussure * (200 + rnd(i) * 180);
      return <circle key={i} cx={1450 + Math.cos(a) * d * (i % 2 ? 1 : -1)} cy={SURFACE_EAU - Math.sin(a) * d * 0.9} r={18 * (1 - eclaboussure * 0.6)} fill="#bfe8ff" opacity={1 - eclaboussure} />;
    })}
    {personnages}
    <LumiereNuit nuit={1} largeur={2400} hauteur={1920} lumieres={[{x: 360, y: 800, r: 420, couleur: '#ffe08a', force: 0.6}]} teinte="#1a2a5a" force={0.5} />
    {/* pluie */}
    {Array.from({length: 120}).map((_, i) => {
      const x = (rnd(i) * 2600 + frame * 6) % 2600 - 100;
      const y = (rnd(i + 7) * 1920 + frame * 38) % 1920;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#9ab8d8" strokeWidth={3} opacity={0.45} />;
    })}
  </svg>
);

export const couleurEau = (k: number) => mix('#1d3f52', '#050c14', k);
