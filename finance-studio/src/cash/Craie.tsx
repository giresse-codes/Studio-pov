import '@fontsource/jetbrains-mono/800.css';
import '@fontsource/permanent-marker/400.css';
import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {useT} from '../composants/anim';
import {C, H, W} from '../style';

// Série Cash, style « mur noir » : tout est tracé à la craie, en direct, sur un grand mur parcouru par la caméra.
export const CRAIE = '#EDEAE0';
export const MUR = '#080C14';
export const MARQUEUR = '"Permanent Marker", cursive';
export const borne = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const doux = Easing.inOut(Easing.cubic);
export const vite = Easing.out(Easing.cubic);
/** 0 → 1 entre a et a + d. */
export const p01 = (t: number, a: number, d = 0.4, e = vite) => interpolate(t, [a, a + d], [0, 1], {...borne, easing: e});
/** 0 → 1 avec dépassement. */
export const rebond = (t: number, a: number, d = 0.35) => interpolate(t, [a, a + d], [0, 1], {...borne, easing: Easing.out(Easing.back(2.2))});

/** Le dessin « bout » : une nouvelle version du tracé toutes les 4 images. */
const useGraine = () => Math.floor(useCurrentFrame() / 4) % 4;

export const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    Promise.all([document.fonts.load('800 44px "JetBrains Mono"'), document.fonts.load('100px "Permanent Marker"', '2 000 €ÉÀ')]).then(() => continueRender(h));
  }, [h]);
};

/* ---------- Caméra et mur ---------- */
export type CleCam = [t: number, x: number, y: number, zoom: number];
export const cameraA = (cles: CleCam[], t: number) => {
  const T = cles.map((c) => c[0]);
  const v = (k: 1 | 2 | 3) => interpolate(t, T, cles.map((c) => c[k]), {...borne, easing: doux});
  // léger mouvement permanent : l'image n'est jamais figée
  return {x: v(1) + Math.sin(t * 0.9) * 7, y: v(2) + Math.cos(t * 0.7) * 9, z: v(3)};
};

export const Mur: React.FC<{cles: CleCam[]; children: React.ReactNode; dessous?: React.ReactNode}> = ({cles, children, dessous}) => {
  const t = useT();
  const f = useCurrentFrame();
  const g = useGraine();
  const {x, y, z} = cameraA(cles, t);
  const vw = W / z + 40;
  const vh = H / z + 40;
  const zone = {x: x - vw / 2, y: y - vh / 2, width: vw, height: vh, filterUnits: 'userSpaceOnUse' as const, colorInterpolationFilters: 'sRGB' as const};
  // traces de craie effacée, très légères, accrochées au mur
  const taches = [];
  const pas = 620;
  for (let i = Math.floor((x - vw / 2) / pas) - 1; i <= (x + vw / 2) / pas + 1; i++)
    for (let j = Math.floor((y - vh / 2) / pas) - 1; j <= (y + vh / 2) / pas + 1; j++) {
      const r = (k: string) => random(`tache${i}_${j}_${k}`);
      taches.push(<ellipse key={`${i}_${j}`} cx={(i + r('x')) * pas} cy={(j + r('y')) * pas} rx={150 + 200 * r('a')} ry={40 + 70 * r('b')} transform={`rotate(${-35 + 30 * r('c')} ${(i + r('x')) * pas} ${(j + r('y')) * pas})`} fill="url(#tache)" />);
    }
  const cam = `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-x} ${-y})`;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #05070B 0%, #0A0F18 45%, #0B111C 78%, #05070B 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 50% at 50% 45%, rgba(22,35,58,0.8) 0%, rgba(22,35,58,0.38) 45%, rgba(22,35,58,0) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="tache">
            <stop offset="0" stopColor="#B9C6DA" stopOpacity={0.055} />
            <stop offset="1" stopColor="#B9C6DA" stopOpacity={0} />
          </radialGradient>
          <filter id="craie" {...zone}>
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={g + 1} result="onde" />
            <feDisplacementMap in="SourceGraphic" in2="onde" scale={8} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.42 0.5" numOctaves={2} seed={3 + (g % 2)} result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -4.2 0 0 0 3.3" result="masque" />
            <feComposite in="d" in2="masque" operator="in" />
          </filter>
          <filter id="flou-or" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={16} />
          </filter>
        </defs>
        <g transform={cam}>
          {taches}
          {dessous}
          <g filter="url(#craie)">{children}</g>
        </g>
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.06, mixBlendMode: 'screen'}}>
        <filter id="grain-mur" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={Math.floor(f / 2) % 40} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain-mur)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 95% 80% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 85%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Une scène accrochée au mur en (x, y), dessinée dans un cadre local 1080 x 1920. Rendue seulement entre a et b. */
export const Panneau: React.FC<{x: number; y: number; a: number; b: number; children: React.ReactNode}> = ({x, y, a, b, children}) => {
  const t = useT();
  if (t < a || t > b) return null;
  return <g transform={`translate(${x - W / 2} ${y - H / 2})`}>{children}</g>;
};

/* ---------- Tracés ---------- */
const Encre = createContext(CRAIE);
export const useEncre = () => useContext(Encre);

/** Un trait qui se trace sous nos yeux à partir de l'instant a. `fond` cache ce qui est derrière. */
export const TraitMain: React.FC<{d: string; a?: number; dur?: number; couleur?: string; ep?: number; fond?: string; opacite?: number; tirets?: string}> = ({d, a = -9, dur = 0.4, couleur, ep = 7, fond, opacite = 1, tirets}) => {
  const t = useT();
  const encre = useEncre();
  const k = p01(t, a, dur, doux);
  if (t < a || k <= 0) return null;
  const plein = k >= 1;
  return (
    <>
      {fond && <path d={d} fill={fond} stroke="none" opacity={p01(t, a + dur * 0.5, dur * 0.5)} />}
      <path
        d={d}
        fill="none"
        stroke={couleur ?? encre}
        strokeWidth={ep}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacite * (tirets ? k : 1)}
        pathLength={plein || tirets ? undefined : 1}
        strokeDasharray={tirets ?? (plein ? undefined : '1 2')}
        strokeDashoffset={plein || tirets ? undefined : 1 - k}
      />
    </>
  );
};

/** Plusieurs traits enchaînés : le dessin complet dure `dur`. */
export const Dessin: React.FC<{traits: Array<string | [string, string?, number?]>; a?: number; dur?: number; ep?: number; couleur?: string; fond?: string}> = ({traits, a = -9, dur = 0.7, ep = 7, couleur, fond}) => {
  const n = traits.length;
  const un = (dur / n) * 1.6;
  return (
    <>
      {traits.map((x, i) => {
        const [d, c, e] = typeof x === 'string' ? [x] : x;
        return <TraitMain key={i} d={d} a={a + (n > 1 ? ((dur - un) * i) / (n - 1) : 0)} dur={n > 1 ? un : dur} couleur={c ?? couleur} ep={e ?? ep} fond={i === 0 ? fond : undefined} />;
      })}
    </>
  );
};

/** Chasse de chaque signe de Permanent Marker (en em), relevée dans la police. */
const CHASSE: Record<string, number> = {"A": 0.702, "B": 0.687, "C": 0.611, "D": 0.589, "E": 0.627, "F": 0.575, "G": 0.789, "H": 0.695, "I": 0.516, "J": 0.669, "K": 0.776, "L": 0.633, "M": 0.974, "N": 0.685, "O": 0.744, "P": 0.64, "Q": 0.744, "R": 0.646, "S": 0.576, "T": 0.607, "U": 0.695, "V": 0.584, "W": 0.994, "X": 0.623, "Y": 0.493, "Z": 0.664, "0": 0.687, "1": 0.322, "2": 0.65, "3": 0.562, "4": 0.582, "5": 0.58, "6": 0.501, "7": 0.576, "8": 0.537, "9": 0.529, " ": 0.37, "€": 0.565, "×": 0.49, "=": 0.587, "+": 0.579, "&": 0.6, "?": 0.557, "!": 0.261, ".": 0.229, ",": 0.204, ":": 0.241, "'": 0.266, "À": 0.702, "É": 0.627, "È": 0.627, "Î": 0.516, "Ô": 0.744, "%": 0.644, "-": 0.609};
export const chasse = (c: string) => CHASSE[c] ?? 0.62;
export const largeurMarqueur = (s: string, taille: number) => [...s].reduce((n, c) => n + chasse(c), 0) * taille;

/** Texte écrit à la main, de gauche à droite. */
export const Ecrit: React.FC<{x: number; y: number; taille: number; a?: number; dur?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; rot?: number; opacite?: number; children: string}> = ({x, y, taille, a = -9, dur = 0.35, couleur, ancre = 'middle', rot = 0, opacite = 1, children}) => {
  const t = useT();
  const encre = useEncre();
  if (t < a) return null;
  const k = p01(t, a, dur, Easing.linear);
  const l = largeurMarqueur(children, taille) + taille;
  const x0 = (ancre === 'middle' ? x - l / 2 : ancre === 'end' ? x - l + taille / 2 : x - taille / 2);
  const id = `e${Math.round(x)}_${Math.round(y)}_${Math.round(a * 100)}`.replace(/-/g, 'm');
  return (
    <g transform={`rotate(${rot} ${x} ${y})`} opacity={opacite}>
      {k < 1 && (
        <clipPath id={id}>
          <path d={`M ${x0} ${y - taille * 1.2} H ${x0 + l * k + 14} L ${x0 + l * k - 14} ${y + taille * 0.5} H ${x0} Z`} />
        </clipPath>
      )}
      <text x={x} y={y} textAnchor={ancre} fontFamily={MARQUEUR} fontSize={taille} fill={couleur ?? encre} clipPath={k < 1 ? `url(#${id})` : undefined}>
        {children}
      </text>
    </g>
  );
};

/* ---------- Formes de base (un peu imparfaites, comme à main levée) ---------- */
export const boite = (x: number, y: number, w: number, h: number, r = 12) =>
  `M ${x + r} ${y + 2} L ${x + w - r} ${y - 2} Q ${x + w} ${y} ${x + w + 1} ${y + r} L ${x + w - 2} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h + 2} L ${x + r} ${y + h - 1} Q ${x} ${y + h} ${x - 1} ${y + h - r} L ${x + 2} ${y + r} Q ${x} ${y} ${x + r + 8} ${y - 3}`;
export const rond = (cx: number, cy: number, rx: number, ry = rx) =>
  `M ${cx + rx * 0.2} ${cy - ry * 1.01} C ${cx - rx * 0.6} ${cy - ry * 1.08} ${cx - rx * 1.05} ${cy - ry * 0.5} ${cx - rx} ${cy + ry * 0.05} C ${cx - rx * 0.97} ${cy + ry * 0.62} ${cx - rx * 0.5} ${cy + ry} ${cx} ${cy + ry} C ${cx + rx * 0.58} ${cy + ry} ${cx + rx} ${cy + ry * 0.55} ${cx + rx} ${cy} C ${cx + rx} ${cy - ry * 0.6} ${cx + rx * 0.55} ${cy - ry * 1.02} ${cx - rx * 0.1} ${cy - ry * 0.97}`;
export const coche = (x: number, y: number, s: number) => `M ${x - s} ${y} L ${x - s * 0.3} ${y + s * 0.75} L ${x + s * 1.1} ${y - s}`;
export const croix = (x: number, y: number, s: number): string[] => [`M ${x - s} ${y - s} L ${x + s} ${y + s}`, `M ${x + s} ${y - s * 1.05} L ${x - s} ${y + s * 0.95}`];
export const coeur = (x: number, y: number, s: number) => `M ${x} ${y + s} C ${x - s * 1.7} ${y - s * 0.1} ${x - s} ${y - s * 1.2} ${x} ${y - s * 0.4} C ${x + s} ${y - s * 1.2} ${x + s * 1.7} ${y - s * 0.1} ${x} ${y + s}`;
/** Gribouillage en zigzag dans une boîte. */
export const gribouille = (x: number, y: number, w: number, h: number, n = 9) => 'M ' + Array.from({length: n + 1}, (_, i) => `${x + (w * i) / n} ${y + (i % 2 ? h : 0) + ((i * 37) % 11)}`).join(' L ');
export {C};
