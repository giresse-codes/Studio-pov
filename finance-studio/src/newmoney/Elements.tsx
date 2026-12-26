import React from 'react';
import {interpolate} from 'remotion';
import {C, couleur as resoudre} from '../style';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {TexteNeon} from '../newfinance/FaceCam';
import {prog, useT} from '../composants/anim';

/** Porte néon : `ouvre` 0 → 1 (le battant pivote, la lumière dorée sort). */
export const Porte: React.FC<{ouvre: number; largeur?: number; couleur?: string}> = ({ouvre, largeur = 180, couleur = 'or'}) => {
  const id = React.useId().replace(/:/g, '');
  const l = resoudre(couleur);
  const trait = ouvre > 0.05 ? l : C.gris;
  // bord libre du battant : se rapproche de la charnière et s'avance vers nous
  const bx = 150 - 108 * ouvre;
  const dy = 22 * ouvre;
  return (
    <svg width={largeur} viewBox="-30 0 240 300" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${4 + 10 * ouvre}px ${trait}88)`, display: 'block'}}>
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l} stopOpacity="0.25" />
          <stop offset="1" stopColor={l} stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l} stopOpacity="0.5" />
          <stop offset="1" stopColor={l} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="30,260 150,260 200,300 -10,300" fill={`url(#s${id})`} opacity={ouvre} />
      <rect x="30" y="20" width="120" height="240" fill={`url(#p${id})`} opacity={ouvre} />
      <path d="M22 260 V12 H158 V260" fill="none" stroke={trait} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      <polygon points={`30,20 ${bx},${20 + dy * 0.3} ${bx},${260 + dy} 30,260`} fill="#0B111C" stroke={trait} strokeWidth="4" strokeLinejoin="round" />
      <circle cx={bx - 14 * (1 - 0.6 * ouvre)} cy={145 + dy * 0.6} r="6" fill={trait} />
    </svg>
  );
};

/** Pastille de pays. */
export const Pastille: React.FC<{children: React.ReactNode; couleur?: string; taille?: number}> = ({children, couleur = 'bleu', taille = 28}) => (
  <div style={{border: `3px solid ${resoudre(couleur)}`, borderRadius: 30, padding: '6px 22px', boxShadow: `0 0 12px ${resoudre(couleur)}44`, whiteSpace: 'nowrap'}}>
    <TexteNeon couleur={couleur} taille={taille}>
      {children}
    </TexteNeon>
  </div>
);

/** Barre de recherche où le texte se tape lettre par lettre entre `a` et `a + d`. */
export const BarreRecherche: React.FC<{texte: string; a: number; d: number; largeur: number; taille?: number; couleur?: string; loupe?: boolean}> = ({texte, a, d, largeur, taille = 44, couleur = 'or', loupe = true}) => {
  const t = useT();
  const c = resoudre(couleur);
  const n = Math.floor(interpolate(t, [a, a + d], [0, texte.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) + 0.001);
  const h = taille * 2.2;
  const curseur = n < texte.length || Math.floor(t * 2.5) % 2 === 0;
  return (
    <div style={{width: largeur, height: h, boxSizing: 'border-box', borderRadius: h / 2, border: `4px solid ${c}`, background: 'rgba(6,9,15,0.9)', boxShadow: `0 0 22px ${c}66, 0 0 60px rgba(0,0,0,0.7)`, display: 'flex', alignItems: 'center', padding: `0 ${loupe ? taille * 0.7 : taille * 0.45}px`, gap: taille * 0.45}}>
      {loupe && (
        <svg width={taille} height={taille} viewBox="0 0 40 40" style={{flex: 'none'}}>
          <circle cx="16" cy="16" r="12" fill="none" stroke={c} strokeWidth="4.5" />
          <path d="M25 25 L37 37" stroke={c} strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}
      <div style={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: taille, letterSpacing: '0.04em', color: C.texte, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center'}}>
        {texte.slice(0, n)}
        <span style={{width: 4, height: taille * 1.05, marginLeft: 6, background: c, opacity: curseur ? 1 : 0}} />
      </div>
    </div>
  );
};

/** Enveloppe qui sort d'un tiroir, avec son étiquette. */
export const Enveloppe: React.FC<{a: number; y: number; yTiroir: number; x: number; rot: number; icone: NomIcone; texte: string}> = ({a, y, yTiroir, x, rot, icone, texte}) => {
  const t = useT();
  const k = prog(t, a, 0.6);
  return (
    <div style={{position: 'absolute', left: x, top: yTiroir + (y - yTiroir) * k, width: 370, height: 118, transform: `rotate(${rot * k}deg)`, opacity: Math.min(1, k * 4), borderRadius: 12, border: `3px solid ${C.or}`, background: '#0D131E', boxShadow: `0 0 14px ${C.or}44`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', overflow: 'hidden'}}>
      <svg width="370" height="118" style={{position: 'absolute', left: -3, top: -3}}>
        <path d="M4 4 L185 50 L366 4" fill="none" stroke={C.or} strokeWidth="2" opacity="0.28" />
      </svg>
      <div style={{width: 58, height: 58, flex: 'none'}}>
        <IconeNeon nom={icone} couleur="or" epaisseur={5} />
      </div>
      <TexteNeon taille={26} style={{lineHeight: 1.15}}>
        {texte}
      </TexteNeon>
    </div>
  );
};

/** Badge nominatif posé sur un rail, position 0 → 1. */
export const Coureur: React.FC<{nom: string; k: number; couleur: string; largeur: number}> = ({nom, k, couleur, largeur}) => {
  const c = resoudre(couleur);
  const L = 190;
  return (
    <div style={{position: 'relative', width: largeur, height: 92}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 44, height: 4, borderRadius: 2, background: C.gris, opacity: 0.35}} />
      <div style={{position: 'absolute', left: 0, top: 43, height: 6, width: (largeur - L) * k + 20, borderRadius: 3, background: c, boxShadow: `0 0 12px ${c}`}} />
      <div style={{position: 'absolute', left: (largeur - L) * k, top: 8, width: L, height: 76, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${c}`, background: '#0A0F18', boxShadow: `0 0 18px ${c}66`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <TexteNeon couleur={couleur} taille={42}>
          {nom}
        </TexteNeon>
      </div>
    </div>
  );
};

/** Pièce en dollars (l'icône « piece » commune affiche €). */
export const PieceDollar: React.FC = () => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" style={{overflow: 'visible', filter: `drop-shadow(0 0 10px ${C.or}88)`}}>
    <circle cx="50" cy="50" r="44" fill="#3A2C0C" stroke={C.or} strokeWidth="6" />
    <text x="50" y="70" textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight="800" fontSize="58" fill={C.or}>
      $
    </text>
  </svg>
);

/** Maison simple en trait néon. */
export const Maison: React.FC<{actuelle?: boolean}> = ({actuelle}) => {
  const c = actuelle ? C.blanc : C.gris;
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" stroke={c} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" style={{overflow: 'visible', filter: actuelle ? `drop-shadow(0 0 10px ${c}88)` : undefined, opacity: actuelle ? 1 : 0.7}}>
      <path d="M8 50 L50 12 L92 50" />
      <path d="M20 42 V90 H80 V42" />
      <path d="M42 90 V64 H58 V90" />
    </svg>
  );
};
