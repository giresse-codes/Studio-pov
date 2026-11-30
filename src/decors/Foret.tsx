import React from 'react';
import {mix, rnd} from '../lib/anim';
import {LumiereNuit} from './communs';

/**
 * Décor « foret » (Mode Survie) : forêt de montagne vue de profil, plans en profondeur,
 * brume, palette froide. jour : 1 = jour, 0.5 = crépuscule, 0 = nuit.
 * Monde 2400 x 1920, sol (pieds) à SOL_FORET.
 */
export const FORET = {largeur: 2400, hauteur: 1920};
export const SOL_FORET = 1600;
export const BUISSON = {x: 520, y: 1600};
export const TRONC_COUCHE = {x: 1650, y: 1600};

type Props = {
  frame: number;
  jour: number;
  buissonBouge?: number; // 0..1 intensité du bruissement
  yeux?: number; // 0..1 yeux d'animal qui brillent dans le buisson
  lumieres?: {x: number; y: number; r: number; couleur: string; force: number}[];
  sol?: React.ReactNode; // objets au sol (branchages, sac…)
  children?: React.ReactNode;
};

const Sapin: React.FC<{x: number; y: number; h: number; c: string; c2?: string}> = ({x, y, h, c, c2}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-h * 0.03} y={-h * 0.18} width={h * 0.06} height={h * 0.2} fill={mix(c, '#000000', 0.4)} />
    {[0, 1, 2, 3].map((i) => {
      const w = h * (0.42 - i * 0.08);
      const yy = -h * 0.12 - i * h * 0.21;
      return <path key={i} d={`M${-w},${yy} L0,${yy - h * 0.34} L${w},${yy} Z`} fill={i % 2 && c2 ? c2 : c} />;
    })}
  </g>
);

export const Foret: React.FC<Props> = ({frame, jour, buissonBouge = 0, yeux = 0, lumieres = [], sol, children}) => {
  const nuit = 1 - jour;
  // ciel froid
  const haut = mix('#0a1024', mix('#3a4f7a', '#7fa6c9', jour), Math.min(1, jour * 1.4));
  const bas = mix('#141c38', mix('#c7795a', '#d9e6ee', Math.max(0, jour - 0.5) * 2), Math.min(1, jour * 1.6));
  const loin = mix('#0f1630', '#5a7290', jour);
  const moyen = mix('#0b1424', '#2f4a4a', jour);
  const proche = mix('#070d18', '#1f3533', jour);
  const solC = mix('#0c0f18', '#4a3a2a', jour);
  const derive = frame * 0.6;
  return (
    <svg width={2400} height={1920} viewBox="0 0 2400 1920" style={{display: 'block'}}>
      <defs>
        <linearGradient id="ciel-foret" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={haut} />
          <stop offset="1" stopColor={bas} />
        </linearGradient>
        <linearGradient id="brume" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d8e8" stopOpacity={0} />
          <stop offset="0.5" stopColor="#c9d8e8" stopOpacity={0.35} />
          <stop offset="1" stopColor="#c9d8e8" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={2400} height={1920} fill="url(#ciel-foret)" />
      {/* étoiles et lune */}
      {Array.from({length: 40}).map((_, i) => (
        <circle key={i} cx={rnd(i) * 2400} cy={rnd(i + 9) * 700} r={1.5 + rnd(i + 3) * 2} fill="#fff" opacity={Math.max(0, nuit * 1.5 - 0.7) * (0.5 + 0.5 * Math.sin(frame / 11 + i))} />
      ))}
      <g opacity={Math.max(0, nuit * 1.4 - 0.4)}>
        <circle cx={1850} cy={300} r={70} fill="#e8eef5" />
        <circle cx={1880} cy={285} r={64} fill={haut} />
      </g>
      {/* montagnes */}
      <path d="M0,900 L300,620 L520,780 L820,520 L1100,760 L1400,560 L1700,800 L2000,600 L2400,820 L2400,1920 L0,1920 Z" fill={loin} />
      <path d="M0,900 L300,620 L360,680 L240,700 Z M820,520 L900,600 L760,620 Z M1400,560 L1480,640 L1330,630 Z" fill="#ffffff" opacity={0.25 * jour + 0.1} />
      {/* rangée lointaine de sapins */}
      {Array.from({length: 34}).map((_, i) => <Sapin key={i} x={i * 74 + rnd(i) * 30} y={1120 + rnd(i + 4) * 40} h={260 + rnd(i * 3) * 120} c={mix(loin, moyen, 0.5)} />)}
      {/* brume lointaine */}
      <rect x={-200 + (derive % 400)} y={1000} width={2800} height={260} fill="url(#brume)" />
      {/* rangée moyenne */}
      {Array.from({length: 16}).map((_, i) => <Sapin key={i} x={i * 160 + rnd(i + 20) * 60} y={1430 + rnd(i + 7) * 40} h={560 + rnd(i * 5) * 200} c={moyen} c2={mix(moyen, '#000', 0.15)} />)}
      <rect x={-300 + ((derive * 1.6) % 600)} y={1260} width={3000} height={260} fill="url(#brume)" opacity={0.8} />
      {/* sol */}
      <path d={`M0,1560 Q600,1520 1200,1570 Q1800,1610 2400,1550 L2400,1920 L0,1920 Z`} fill={solC} />
      {Array.from({length: 70}).map((_, i) => (
        <ellipse key={i} cx={rnd(i + 50) * 2400} cy={1580 + rnd(i + 51) * 300} rx={10} ry={5} fill={['#8a4a1f', '#a8682a', '#6b3a1a'][i % 3]} opacity={0.35 + jour * 0.4}
          transform={`rotate(${rnd(i) * 180},${rnd(i + 50) * 2400},${1580 + rnd(i + 51) * 300})`} />
      ))}
      {/* rochers */}
      <path d="M1100,1600 Q1120,1530 1190,1520 Q1260,1530 1270,1600 Z" fill={mix('#1a1f2a', '#6a6f7a', jour)} />
      <path d="M2050,1590 Q2070,1550 2120,1546 Q2170,1552 2180,1590 Z" fill={mix('#1a1f2a', '#6a6f7a', jour)} />
      {/* tronc couché */}
      <g transform={`translate(${TRONC_COUCHE.x},${TRONC_COUCHE.y})`}>
        <rect x={-260} y={-70} width={520} height={74} rx={36} fill={mix('#1a120c', '#5b3b2a', jour)} />
        <ellipse cx={260} cy={-33} rx={30} ry={37} fill={mix('#2a1c12', '#8a5a3a', jour)} />
        <ellipse cx={260} cy={-33} rx={16} ry={20} fill="none" stroke={mix('#1a120c', '#5b3b2a', jour)} strokeWidth={4} />
        {[-180, -60, 80].map((x) => <path key={x} d={`M${x},-70 q10,-20 24,-24`} stroke={mix('#1a120c', '#5b3b2a', jour)} strokeWidth={8} fill="none" />)}
      </g>
      {/* fougères */}
      {[300, 980, 1400, 2250].map((x, i) => (
        <g key={x} transform={`translate(${x},1600)`}>
          {[-50, -20, 10, 40].map((a) => <path key={a} d={`M0,0 Q${a},-80 ${a * 2},-140`} stroke={mix('#0f1a14', '#3f6a3a', jour)} strokeWidth={10} fill="none" strokeLinecap="round" />)}
        </g>
      ))}
      {sol}
      {/* buisson qui peut bouger */}
      <g transform={`translate(${BUISSON.x},${BUISSON.y}) rotate(${Math.sin(frame * 1.7) * 4 * buissonBouge})`}>
        {[[-90, -70, 80], [0, -110, 100], [90, -70, 80], [-40, -40, 70], [50, -40, 70]].map(([x, y, r], i) => (
          <circle key={i} cx={x + Math.sin(frame * 2 + i) * 6 * buissonBouge} cy={y} r={r} fill={mix('#08110c', '#2a4a2a', jour)} />
        ))}
      </g>
      {/* grands troncs au premier plan */}
      {[60, 2330].map((x) => <rect key={x} x={x - 60} y={0} width={120} height={1920} fill={proche} />)}
      <LumiereNuit nuit={nuit} largeur={2400} hauteur={1920} lumieres={lumieres} teinte="#1a2a5a" force={0.9} />
      {/* yeux d'animal : ils brillent dans le noir (au-dessus de l'obscurité) */}
      {yeux > 0 && [[-24, -90], [24, -90]].map(([x, y], i) => (
        <g key={i} opacity={yeux} transform={`translate(${BUISSON.x},${BUISSON.y})`}>
          <circle cx={x} cy={y} r={26} fill="#ffe08a" opacity={0.3} />
          <circle cx={x} cy={y} r={10} fill="#fff1b0" />
        </g>
      ))}
      {/* brume au sol */}
      <rect x={-400 + ((derive * 2.2) % 800)} y={1460} width={3200} height={240} fill="url(#brume)" opacity={0.7} />
      <g style={{filter: `brightness(${1 - nuit * 0.25}) saturate(${1 - nuit * 0.3})`}}>{children}</g>
    </svg>
  );
};
