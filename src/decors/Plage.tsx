import React from 'react';
import {mix, rnd} from '../lib/anim';
import {POLICE} from '../lib/theme';
import {LumiereNuit} from './communs';

/**
 * Décor « plage » (Mode Survie) : plage de l'Atlantique vue de profil, ciel couvert et froid.
 * La plage (sable, drapeaux, poste de secours) est à gauche, la mer s'étend à droite.
 * `recul` (0..1) éloigne la plage (elle glisse vers la gauche) pour montrer le courant.
 * Monde 2400 x 1920, surface de l'eau à SURFACE_MER.
 */
export const PLAGE = {largeur: 2400, hauteur: 1920};
export const SURFACE_MER = 1180;

type Props = {
  frame: number;
  recul?: number;
  sombre?: number; // 0..1 assombrissement (tension)
  children?: React.ReactNode; // nageur (repère monde)
};

const Drapeau: React.FC<{x: number; y: number; c: string; frame: number}> = ({x, y, c, frame}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-4} y={-260} width={8} height={260} fill="#e8e8f0" />
    <path d={`M4,-258 Q50,${-250 + Math.sin(frame / 5) * 8} 96,-240 Q50,${-220 + Math.sin(frame / 5 + 1) * 8} 4,-200 Z`} fill={c} />
  </g>
);

export const Plage: React.FC<Props> = ({frame, recul = 0, sombre = 0.3, children}) => {
  const dx = -recul * 900;
  return (
    <svg width={2400} height={1920} viewBox="0 0 2400 1920" style={{display: 'block'}}>
      <defs>
        <linearGradient id="ciel-plage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f7590" />
          <stop offset="1" stopColor="#b9c6d2" />
        </linearGradient>
        <linearGradient id="mer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f6a80" />
          <stop offset="1" stopColor="#0a2230" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={2400} height={1920} fill="url(#ciel-plage)" />
      {/* nuages lourds */}
      {Array.from({length: 7}).map((_, i) => {
        const cx = ((rnd(i) * 2600 + frame * (0.3 + i * 0.05)) % 2800) - 200;
        return (
          <g key={i} fill={mix('#8a9aac', '#d8e0e8', rnd(i + 2))} opacity={0.85}>
            <ellipse cx={cx} cy={180 + i * 60} rx={220} ry={60} />
            <ellipse cx={cx + 120} cy={150 + i * 60} rx={140} ry={70} />
          </g>
        );
      })}
      {/* plage (glisse avec le recul) */}
      <g transform={`translate(${dx},0)`}>
        <path d={`M-400,1080 L700,1080 Q900,1100 1050,${SURFACE_MER + 20} L-400,${SURFACE_MER + 20} Z`} fill="#d8c08a" />
        <path d={`M-400,1040 Q100,980 500,1060 L700,1080 L-400,1080 Z`} fill="#c2a872" />
        {/* dunes */}
        <path d="M-400,1050 Q-100,900 200,1000 Q400,940 600,1060 L-400,1060 Z" fill="#b89a62" />
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${-300 + i * 90},1010 q6,-40 14,-60`} stroke="#6f8a4a" strokeWidth={5} fill="none" />)}
        {/* poste de secours */}
        <g transform="translate(300,1080)">
          <rect x={-10} y={-330} width={14} height={330} fill="#e8e8f0" />
          <rect x={150} y={-330} width={14} height={330} fill="#e8e8f0" />
          <rect x={-40} y={-470} width={240} height={150} rx={8} fill="#e23b2e" />
          <rect x={-10} y={-450} width={70} height={60} fill="#bfe8ff" />
          <text x={120} y={-370} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={34} fill="#fff">SECOURS</text>
          <path d="M-60,-470 L80,-540 L220,-470 Z" fill="#c22b20" />
        </g>
        {/* drapeaux de baignade */}
        <Drapeau x={560} y={1080} c="#2e7dd8" frame={frame} />
        <Drapeau x={800} y={1100} c="#2e7dd8" frame={frame + 9} />
        <Drapeau x={660} y={1080} c="#ff4757" frame={frame + 4} />
      </g>
      {/* mer */}
      <rect x={0} y={SURFACE_MER} width={2400} height={740} fill="url(#mer)" />
      {/* bande sombre du courant (couloir) */}
      <rect x={1100 + dx * 0.2} y={SURFACE_MER} width={600} height={740} fill="#06161f" opacity={0.25} />
      {children}
      {/* eau devant le nageur (le corps immergé paraît sous l'eau) */}
      <rect x={0} y={SURFACE_MER + 10} width={2400} height={730} fill="#0a2230" opacity={0.55} />
      {/* vagues de surface, devant le nageur */}
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M-100,${SURFACE_MER + r * 26} ${Array.from({length: 40}).map((_, i) => `q32,${i % 2 ? 14 : -14} 64,0`).join(' ')}`}
          stroke={r ? '#4f8aa0' : '#e8f4f8'} strokeWidth={r ? 6 : 8} fill="none" opacity={r ? 0.6 : 0.9}
          transform={`translate(${-((frame * (2 + r)) % 128)},${Math.sin(frame / 12 + r) * 6})`} />
      ))}
      {/* écume sur le rivage */}
      <g transform={`translate(${dx},0)`}>
        {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={900 + i * 30 + Math.sin(frame / 8 + i) * 10} cy={SURFACE_MER + 6} rx={26} ry={8} fill="#ffffff" opacity={0.8} />)}
      </g>
      <LumiereNuit nuit={sombre} largeur={2400} hauteur={1920} lumieres={[]} teinte="#2a3a5a" force={0.8} />
    </svg>
  );
};
