import React from 'react';
import {mix, rnd} from '../lib/anim';
import {POLICE} from '../lib/theme';
import {LumiereNuit} from './communs';

/**
 * Décor « appart-incendie » (Mode Survie) : appartement au 5e étage, la nuit, en coupe.
 * À gauche la chambre (lit, fenêtre), au centre la porte d'entrée, à droite le couloir de l'immeuble
 * (escalier, ascenseur) qui peut se remplir de fumée. Monde 2400 x 1920, sol à SOL_APPART.
 */
export const APPART = {largeur: 2400, hauteur: 1920};
export const SOL_APPART = 1610;
export const PORTE = {x: 1560, w: 150, haut: 1040};
export const FENETRE_APPART = {x: 820, y: 520, w: 460, h: 560};

type Props = {
  frame: number;
  fumeeCouloir?: number; // 0..1 : remplissage du couloir (du plafond vers le bas)
  fumeeSousPorte?: number; // 0..1 : volutes qui passent sous la porte
  fumeeChambre?: number; // 0..1 : couche de fumée au plafond de la chambre
  serviettes?: number; // 0..1 : serviettes mouillées au bas de la porte
  porteOuverte?: number; // 0..1
  alarme?: boolean; // détecteur qui clignote
  lumiereAllumee?: boolean;
  children?: React.ReactNode; // personnages
};

const COUPE = '#3a2a2a';

const Fumee: React.FC<{x: number; y: number; w: number; h: number; k: number; frame: number; seed?: number}> = ({x, y, w, h, k, frame, seed = 0}) => {
  if (k <= 0) return null;
  const hauteur = h * k;
  return (
    <g>
      <rect x={x} y={y} width={w} height={hauteur} fill="#6b6f78" opacity={0.75} />
      {Array.from({length: Math.ceil(w / 70)}).map((_, i) => (
        <circle key={i} cx={x + i * 70 + Math.sin(frame / 20 + i + seed) * 20} cy={y + hauteur + Math.sin(frame / 14 + i * 2) * 10} r={48 + rnd(i + seed) * 30}
          fill="#7a7e88" opacity={0.7} />
      ))}
    </g>
  );
};

export const AppartIncendie: React.FC<Props> = ({
  frame, fumeeCouloir = 0, fumeeSousPorte = 0, fumeeChambre = 0, serviettes = 0, porteOuverte = 0, alarme = true, lumiereAllumee = false, children,
}) => {
  const P = PORTE;
  const F = FENETRE_APPART;
  const clignote = alarme && Math.floor(frame / 10) % 2 === 0;
  return (
    <svg width={2400} height={1920} viewBox="0 0 2400 1920" style={{display: 'block'}}>
      {/* chambre */}
      <rect x={0} y={0} width={P.x} height={1470} fill="#6f7fb0" />
      <rect x={0} y={1180} width={P.x} height={290} fill="#5f6e9c" />
      <rect x={0} y={1170} width={P.x} height={14} fill="#c9d0e8" />
      {/* couloir de l'immeuble */}
      <rect x={P.x + P.w} y={0} width={2400 - P.x - P.w} height={1470} fill="#b8b0a0" />
      <rect x={P.x + P.w} y={1180} width={2400 - P.x - P.w} height={290} fill="#8f8676" />
      {/* fenêtre : ville la nuit */}
      <g>
        <rect x={F.x} y={F.y} width={F.w} height={F.h} fill="#0b1033" />
        {Array.from({length: 7}).map((_, i) => {
          const bx = F.x + i * 70, bh = 160 + rnd(i) * 220;
          return (
            <g key={i}>
              <rect x={bx} y={F.y + F.h - bh} width={64} height={bh} fill="#1a2050" />
              {Array.from({length: 6}).map((__, k) => rnd(i * 9 + k) > 0.6 && <rect key={k} x={bx + 10 + (k % 2) * 26} y={F.y + F.h - bh + 20 + Math.floor(k / 2) * 40} width={16} height={18} fill="#ffd86b" />)}
            </g>
          );
        })}
        {/* lueur orange de l'incendie en bas */}
        <rect x={F.x} y={F.y + F.h - 180} width={F.w} height={180} fill="#ff6a1a" opacity={0.25 + Math.sin(frame / 5) * 0.08} />
        <rect x={F.x - 20} y={F.y - 20} width={F.w + 40} height={F.h + 40} fill="none" stroke="#e8e8f0" strokeWidth={24} />
        <rect x={F.x + F.w / 2 - 7} y={F.y} width={14} height={F.h} fill="#e8e8f0" />
        <rect x={F.x - 50} y={F.y + F.h + 16} width={F.w + 100} height={24} rx={6} fill="#e8e8f0" />
      </g>
      {/* posters, étagère */}
      <rect x={300} y={460} width={220} height={300} rx={8} fill="#2d2d3a" />
      <path d="M330,720 L410,560 L490,720 Z" fill="#4a5a8a" />
      <rect x={1340} y={700} width={150} height={14} rx={4} fill="#8a6a4a" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={1350 + i * 30} y={630} width={24} height={70} rx={3} fill={['#e74c3c', '#3498db', '#f1c40f', '#2ecc71'][i]} />)}
      {/* lit */}
      <rect x={120} y={1380} width={560} height={150} rx={10} fill="#8a6a4a" />
      <rect x={110} y={1250} width={40} height={360} rx={10} fill="#7a5a3a" />
      <rect x={130} y={1330} width={545} height={70} rx={24} fill="#f0ece4" />
      <path d="M260,1330 Q450,1300 680,1340 L680,1420 Q470,1440 260,1420 Z" fill="#4a7bd0" />
      <rect x={140} y={1290} width={150} height={60} rx={28} fill="#ffffff" />
      {/* table de nuit + téléphone */}
      <rect x={700} y={1430} width={110} height={180} rx={8} fill="#8a6a4a" />
      {/* couloir : escalier + ascenseur */}
      <g>
        <rect x={1860} y={900} width={200} height={710} rx={6} fill="#5a6070" />
        <rect x={1870} y={910} width={88} height={690} fill="#9aa3b5" />
        <rect x={1962} y={910} width={88} height={690} fill="#9aa3b5" />
        <rect x={1900} y={820} width={140} height={60} rx={8} fill="#2d2d3a" />
        <text x={1970} y={862} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={28} fill="#ff4757">ASCENSEUR</text>
        <rect x={2140} y={980} width={180} height={630} fill="#3a7a4a" />
        <rect x={2150} y={990} width={160} height={610} fill="#4a9a5a" />
        <rect x={2140} y={880} width={180} height={70} rx={8} fill="#1f9c4f" />
        <text x={2230} y={926} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={30} fill="#fff">🏃 ESCALIER</text>
      </g>
      {/* sol */}
      <rect x={0} y={1470} width={2400} height={250} fill="#7a5a3a" />
      {Array.from({length: 6}).map((_, r) => <line key={r} x1={0} x2={2400} y1={1470 + r * 42} y2={1470 + r * 42} stroke="#5a4028" strokeWidth={3} />)}
      <rect x={0} y={1452} width={2400} height={22} fill="#e8e0d0" />
      {/* fumée du couloir */}
      <Fumee x={P.x + P.w} y={96} w={2400 - P.x - P.w} h={1374} k={fumeeCouloir} frame={frame} seed={3} />
      {/* fumée dans la chambre (plafond) */}
      <Fumee x={46} y={96} w={P.x - 46} h={1374} k={fumeeChambre} frame={frame} seed={8} />
      {/* cloison + porte d'entrée */}
      <rect x={P.x - 20} y={0} width={20} height={P.haut} fill="#4a4a5a" />
      <rect x={P.x + P.w} y={0} width={20} height={P.haut} fill="#4a4a5a" />
      <rect x={P.x - 20} y={P.haut - 20} width={P.w + 40} height={24} fill="#4a4a5a" />
      <g transform={`translate(${P.x},${P.haut}) scale(${1 - porteOuverte * 0.85},1)`}>
        <rect x={0} y={0} width={P.w} height={SOL_APPART - P.haut} fill="#8a5a3a" />
        <rect x={16} y={30} width={P.w - 32} height={220} rx={6} fill="#7a4a2a" />
        <rect x={16} y={300} width={P.w - 32} height={240} rx={6} fill="#7a4a2a" />
        <circle cx={20} cy={300} r={12} fill="#c9cfdb" />
      </g>
      {/* volutes qui passent sous la porte */}
      {fumeeSousPorte > 0 && Array.from({length: 7}).map((_, i) => {
        const t = ((frame * 0.012 + i / 7) % 1);
        return <circle key={i} cx={P.x - t * 360} cy={SOL_APPART - 20 - t * 180 - Math.sin(frame / 10 + i) * 14} r={20 + t * 40} fill="#8a8e98" opacity={fumeeSousPorte * 0.6 * (1 - t)} />;
      })}
      {/* serviettes mouillées */}
      {serviettes > 0 && (
        <g transform={`translate(${P.x - 10},${SOL_APPART}) scale(${serviettes},1)`}>
          <rect x={-150} y={-36} width={160} height={36} rx={14} fill="#4aa8d8" />
          <rect x={-150} y={-36} width={160} height={10} rx={5} fill="#7fc6ff" />
          {[0, 1, 2].map((i) => <circle key={i} cx={-120 + i * 50} cy={6} r={5} fill="#7fc6ff" />)}
        </g>
      )}
      {/* plafond / dalles coupées */}
      <rect x={0} y={0} width={2400} height={96} fill={COUPE} />
      <rect x={0} y={1720} width={2400} height={200} fill={COUPE} />
      <rect x={0} y={1720} width={2400} height={14} fill="#5a4040" />
      {Array.from({length: 60}).map((_, i) => <line key={i} x1={i * 44} y1={1920} x2={i * 44 + 120} y2={1740} stroke="#4a3636" strokeWidth={8} />)}
      <rect x={0} y={0} width={46} height={1920} fill={COUPE} />
      <rect x={2354} y={0} width={46} height={1920} fill={COUPE} />
      <text x={200} y={1820} fontFamily={POLICE} fontWeight={900} fontSize={60} fill="#7a5a5a">5e ÉTAGE</text>
      {/* détecteur de fumée (chambre) */}
      <g transform="translate(900,96)">
        <rect x={-50} y={0} width={100} height={26} rx={10} fill="#e8e8f0" />
        <circle cx={0} cy={22} r={9} fill={clignote ? '#ff3030' : '#6a2020'} />
        {clignote && <circle cx={0} cy={22} r={40} fill="#ff3030" opacity={0.3} />}
      </g>
      <LumiereNuit nuit={lumiereAllumee ? 0.4 : 1} largeur={2400} hauteur={1920} teinte="#1a2050" force={0.75} lumieres={[
        {x: F.x + F.w / 2, y: F.y + F.h, r: 520, couleur: '#ff8a3a', force: 0.35},
        {x: 900, y: 140, r: 220, couleur: '#ff3030', force: clignote ? 0.6 : 0},
        {x: 2050, y: 700, r: 500, couleur: '#c9d0e8', force: 0.25},
      ]} />
      <g style={{filter: 'brightness(0.85) saturate(0.85)'}}>{children}</g>
    </svg>
  );
};

export const couleurFumee = (k: number) => mix('#6b6f78', '#2d2f36', k);
