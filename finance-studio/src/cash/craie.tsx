import '@fontsource/permanent-marker/400.css';
import '@fontsource/jetbrains-mono/800.css';
import React from 'react';
import {Easing, interpolate, random} from 'remotion';
import {useT} from '../composants/anim';
import {Mot, norm} from '../composants/TexteMotAMot';

// Série « Cash », style « MUR NOIR » : composants réutilisables.
// TraitMain (trait à la craie qui se trace), TagBombe (montant à la bombe dorée), CourbeOr (flèche dorée),
// CalculMain (ligne écrite à la main), Entoure, Perso (bonhomme à la craie), Mur, Panneau, SousTitres.
export const P = {craie: '#ECE8DF', or: '#F5B731', vert: '#2ECC71', rouge: '#FF4D3D', gris: '#7F8791', fond: '#070B13'} as const;
const MARQUEUR = '"Permanent Marker", cursive';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type Pt = [number, number];

/** 0 → 1 entre a et a + d, en douceur. */
export const av = (t: number, a: number, d = 0.4, easing: (n: number) => number = Easing.inOut(Easing.quad)) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing});
export const rebond = (t: number, a: number, d = 0.35) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ligne = (pts: Pt[], ferme = false) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + (ferme ? 'Z' : '');
export const rond = (x: number, y: number, r: number, ry = r) => `M${x - r * 0.5} ${y - ry * 0.87}A${r} ${ry} 0 1 1 ${x - r * 0.52} ${y - ry * 0.85}Z`;
export const boite = (x: number, y: number, l: number, h: number) => `M${x} ${y}H${x + l}V${y + h}H${x}Z`;

/** Filtre craie : bords irréguliers qui « respirent » et grain. À poser une fois par page. */
export const FiltreCraie: React.FC = () => {
  const t = useT();
  const g = Math.floor(t * 6) % 5;
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <defs>
        <filter id="craie" filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={0.028} numOctaves={2} seed={3 + g} result="onde" />
          <feDisplacementMap in="SourceGraphic" in2="onde" scale={9} xChannelSelector="R" yChannelSelector="G" result="trait" />
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.62" numOctaves={1} seed={11} result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  5.5 0 0 0 -1.15" result="trous" />
          <feComposite in="trait" in2="trous" operator="in" />
        </filter>
      </defs>
    </svg>
  );
};

type TraitProps = {d: string; a?: number; dur?: number; l?: number; c?: string; f?: string; o?: number; halo?: boolean};
/** Trait à la craie, tracé en direct entre a et a + dur. f : remplissage. */
export const TraitMain: React.FC<TraitProps> = ({d, a = -9, dur = 0.45, l = 7, c = P.craie, f, o = 1, halo}) => {
  const t = useT();
  if (t < a) return null;
  const p = av(t, a, dur);
  const tir = p < 1 ? {pathLength: 1, strokeDasharray: '1 1.5', strokeDashoffset: 1 - p} : {};
  const s = {d, fill: 'none', stroke: c, strokeLinecap: 'round', strokeLinejoin: 'round', ...tir} as const;
  return (
    <g opacity={o}>
      {f && <path d={d} fill={f} opacity={Math.min(1, p * 2)} />}
      {halo && <path {...s} strokeWidth={l * 5} opacity={0.08} />}
      {halo && <path {...s} strokeWidth={l * 2.6} opacity={0.16} />}
      <path {...s} strokeWidth={l} />
      {l > 5 && <path {...s} strokeWidth={l * 0.35} opacity={0.5} transform={`translate(${l * 0.55} ${-l * 0.5})`} />}
    </g>
  );
};

/** Plusieurs traits qui se suivent, le tout en dur secondes. */
export const Traits: React.FC<Omit<TraitProps, 'd'> & {ds: string[]}> = ({ds, a = -9, dur = 0.6, ...r}) => {
  const pas = dur / (ds.length + 1);
  return (
    <>
      {ds.map((d, i) => (
        <TraitMain key={i} d={d} a={a + i * pas} dur={pas * 2} {...r} />
      ))}
    </>
  );
};

type EcritProps = {x: number; y: number; txt: string; a?: number; dur?: number; taille?: number; c?: string; ancre?: 'start' | 'middle' | 'end'; o?: number; halo?: boolean; serre?: boolean};
/** Texte écrit au marqueur, lettre après lettre. */
export const CalculMain: React.FC<EcritProps> = ({x, y, txt, a = -9, dur, taille = 80, c = P.craie, ancre = 'middle', o = 1, halo, serre}) => {
  const t = useT();
  if (t < a) return null;
  const n = txt.length;
  const d = dur ?? Math.min(0.6, n * 0.045);
  const lettres = [...txt].map((ch, i) => (
    <tspan key={i} fontSize={serre && ch === ' ' ? taille * 0.4 : undefined} fillOpacity={av(t, a + (i / n) * d, 0.07)} strokeOpacity={av(t, a + (i / n) * d, 0.07)}>
      {ch === ' ' ? '\u00a0' : ch}
    </tspan>
  ));
  const s = {x, y, textAnchor: ancre, fontFamily: MARQUEUR, fontSize: taille, fill: c} as const;
  return (
    <g opacity={o}>
      {halo && (
        <text {...s} stroke={c} strokeWidth={taille * 0.12} strokeLinejoin="round" opacity={0.42} style={{filter: `blur(${taille * 0.07}px)`}}>
          {lettres}
        </text>
      )}
      <text {...s}>{lettres}</text>
    </g>
  );
};

/** Montant tagué à la bombe dorée : halo, éclaboussures, coulures (dx relatifs au centre). */
export const TagBombe: React.FC<EcritProps & {larg: number; coulures?: number[]; graine?: string}> = ({larg, coulures = [-0.38, -0.12, 0.17, 0.4], graine = 'tag', ...e}) => {
  const t = useT();
  const {x, y, a = -9, taille = 200, c = P.or, dur = 0.35} = e;
  if (t < a) return null;
  const debut = a < 0 ? -1.2 : a;
  return (
    <g>
      {Array.from({length: 46}).map((_, i) => {
        const u = random(graine + i);
        const v = random(graine + 'v' + i);
        const s = random(graine + 's' + i);
        const k = av(t, debut + u * dur, 0.08);
        return <circle key={i} cx={x + (u - 0.5) * larg * 1.16} cy={y - taille * 0.36 + (v - 0.5) * taille * 1.45} r={1.5 + s * s * s * 9} fill={c} opacity={0.75 * k} />;
      })}
      <CalculMain serre {...e} c={c} taille={taille} dur={dur} halo />
      {coulures.map((k, i) => {
        const h = av(t, debut + dur + i * 0.12, 1.6 + i * 0.3, Easing.out(Easing.quad)) * taille * (0.2 + 0.28 * random(graine + 'c' + i));
        return h > 1 ? <path key={i} d={`M${x + k * larg} ${y - taille * 0.1}v${h + taille * 0.08}`} stroke={c} strokeWidth={taille * 0.034} strokeLinecap="round" /> : null;
      })}
    </g>
  );
};

/** Geste rapide qui entoure (deux tours). */
export const Entoure: React.FC<{x: number; y: number; rx: number; ry: number; a: number; c?: string; l?: number}> = ({x, y, rx, ry, a, c = P.craie, l = 9}) => {
  const pts: Pt[] = Array.from({length: 61}, (_, i) => {
    const g = -2.4 + (i / 60) * Math.PI * 4.15;
    const k = 1 + 0.07 * (i / 60) + 0.02 * Math.sin(i);
    return [x + Math.cos(g) * rx * k, y + Math.sin(g) * ry * k];
  });
  return <TraitMain d={ligne(pts)} a={a} dur={0.45} c={c} l={l} />;
};

/** Courbe dorée avec sa pointe de flèche, à partir d'une liste de points. */
export const CourbeOr: React.FC<{pts: Pt[]; p: number; l?: number; pointe?: boolean; c?: string}> = ({pts, p, l = 13, pointe = true, c = P.or}) => {
  if (p <= 0) return null;
  const n = (pts.length - 1) * Math.min(1, p);
  const i = Math.min(pts.length - 2, Math.floor(n));
  const bout: Pt = [mix(pts[i][0], pts[i + 1][0], n - i), mix(pts[i][1], pts[i + 1][1], n - i)];
  const vus = [...pts.slice(0, i + 1), bout];
  const arr = pts[Math.max(0, i - 1)];
  const g = Math.atan2(pts[i + 1][1] - arr[1], pts[i + 1][0] - arr[0]);
  const aile = (s: number): Pt => [bout[0] - Math.cos(g + s) * l * 4.6, bout[1] - Math.sin(g + s) * l * 4.6];
  return (
    <>
      <TraitMain d={ligne(vus)} c={c} l={l} halo />
      {pointe && <TraitMain d={ligne([aile(0.55), bout, aile(-0.55)])} c={c} l={l} halo />}
    </>
  );
};

/* ---------- Bonhomme à la craie ---------- */
const ik = (A: Pt, B: Pt, l: number, sens: number): [Pt, Pt] => {
  const D = Math.min(Math.hypot(B[0] - A[0], B[1] - A[1]), 2 * l - 0.5);
  const g = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const c = Math.acos(D / 2 / l);
  return [
    [A[0] + Math.cos(g + sens * c) * l, A[1] + Math.sin(g + sens * c) * l],
    [A[0] + Math.cos(g) * D, A[1] + Math.sin(g) * D],
  ];
};
export type Humeur = 'neutre' | 'content' | 'surpris' | 'fatigue' | 'fache' | 'malin';
/**
 * Bonhomme bâton : pieds en (x, y), environ 370 unités de haut. Mains (mg, md) et pieds (pg, pd) en coordonnées
 * locales, y vers le haut négatif. « toi » a la tête pleine, les autres ont une tête en contour.
 */
export const Perso: React.FC<{
  x: number; y: number; s?: number; miroir?: boolean; a?: number; qui?: 'toi' | 'chef' | 'vieux' | 'voisin';
  mg?: Pt; md?: Pt; pg?: Pt; pd?: Pt; bassin?: Pt; penche?: number; tete?: Pt; humeur?: Humeur; regard?: number; dos?: boolean; c?: string; children?: React.ReactNode;
}> = ({x, y, s = 1, miroir, a = -9, qui = 'toi', mg = [-62, -130], md = [62, -130], pg = [-36, 0], pd = [36, 0], bassin = [0, -135], penche = 0, tete = [0, 0], humeur = 'neutre', regard = 0, dos, c = P.craie, children}) => {
  const t = useT();
  if (t < a) return null;
  const cou: Pt = [bassin[0] + penche, bassin[1] - 118];
  const ep: Pt = [cou[0], cou[1] + 14];
  const T: Pt = [cou[0] + penche * 0.4 + tete[0], cou[1] - 52 + tete[1]];
  // coude vers l'extérieur quand la main est au-dessus de l'épaule, sinon vers le bas
  const bras = (m: Pt, cote: number) => {
    const [u, v] = [ik(ep, m, 66, 1), ik(ep, m, 66, -1)];
    const haut = m[1] < ep[1] - 30 && Math.abs(m[0]) < 90;
    return (haut ? u[0][0] * cote > v[0][0] * cote : u[0][1] > v[0][1]) ? u : v;
  };
  const [cg, hg] = bras(mg, -1);
  const [cd, hd] = bras(md, 1);
  const [gg, fg] = ik(bassin, pg, 70, -1);
  const [gd, fd] = ik(bassin, pd, 70, -1);
  const plein = qui === 'toi';
  const e = plein ? P.fond : c;
  const cil = Math.floor(t * 30 + x) % 97 < 4 || humeur === 'fatigue';
  const X = T[0] + regard * 12;
  const Y = T[1];
  const tr = {a, dur: 0.35, c, l: 13};
  const bouche = {neutre: `M${X - 13} ${Y + 24}H${X + 13}`, content: `M${X - 20} ${Y + 14}Q${X} ${Y + 40} ${X + 20} ${Y + 14}`, surpris: rond(X, Y + 25, 8, 11), fatigue: `M${X - 16} ${Y + 28}Q${X} ${Y + 16} ${X + 16} ${Y + 28}`, fache: `M${X - 18} ${Y + 30}Q${X} ${Y + 14} ${X + 18} ${Y + 30}`, malin: `M${X - 14} ${Y + 24}Q${X + 6} ${Y + 32} ${X + 20} ${Y + 14}`}[humeur];
  const so = {neutre: [0, 0], content: [-3, -3], surpris: [-9, -9], fatigue: [-3, 4], fache: [-5, 7], malin: [4, -9]}[humeur];
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -s : s} ${s})`}>
      <TraitMain d={ligne([fg, gg, bassin, gd, fd])} {...tr} />
      <TraitMain d={ligne([bassin, cou])} {...tr} />
      {qui === 'chef' && <TraitMain d={`M${cou[0] - 24} ${cou[1] + 34}H${cou[0] + 24}L${bassin[0] + 38} ${bassin[1] + 46}H${bassin[0] - 38}Z`} a={a} dur={0.35} l={5} c={c} f={P.fond} />}
      <TraitMain d={ligne([hg, cg, ep, cd, hd])} {...tr} />
      <TraitMain d={rond(T[0], T[1], 50)} a={a} dur={0.35} l={8} c={c} f={plein ? c : P.fond} />
      {qui === 'chef' && <TraitMain d={`M${T[0] - 40} ${T[1] - 34}V${T[1] - 70}C${T[0] - 84} ${T[1] - 84} ${T[0] - 62} ${T[1] - 138} ${T[0] - 26} ${T[1] - 122}C${T[0] - 14} ${T[1] - 154} ${T[0] + 24} ${T[1] - 150} ${T[0] + 30} ${T[1] - 122}C${T[0] + 66} ${T[1] - 134} ${T[0] + 80} ${T[1] - 84} ${T[0] + 40} ${T[1] - 70}V${T[1] - 34}Z`} a={a} dur={0.4} l={7} c={c} f={P.fond} />}
      {qui === 'vieux' && <TraitMain d={`M${T[0] - 56} ${T[1] - 28}C${T[0] - 50} ${T[1] - 78} ${T[0] + 40} ${T[1] - 80} ${T[0] + 62} ${T[1] - 30}Z`} a={a} dur={0.4} l={7} c={c} f={c} />}
      {!dos && t > a + 0.2 && (
        <g stroke={e} strokeWidth={6} strokeLinecap="round" fill="none">
          {[-17, 17].map((dx) => (cil ? <path key={dx} d={`M${X + dx - 7} ${Y - 2}h14`} /> : <ellipse key={dx} cx={X + dx} cy={Y - 3} rx={humeur === 'surpris' ? 7 : 4} ry={humeur === 'surpris' ? 10 : 7} fill={e} stroke="none" />))}
          <path d={`M${X - 27} ${Y - 22 + so[0]}L${X - 9} ${Y - 22 + so[1]}M${X + 9} ${Y - 22 + (humeur === 'malin' ? -10 : so[1])}L${X + 27} ${Y - 22 + (humeur === 'malin' ? -6 : so[0])}`} strokeWidth={5} />
          <path d={bouche} />
          {(qui === 'chef' || qui === 'vieux') && <path d={`M${X - 24} ${Y + 14}Q${X - 12} ${Y + 4} ${X} ${Y + 12}Q${X + 12} ${Y + 4} ${X + 24} ${Y + 14}`} strokeWidth={8} />}
        </g>
      )}
      {children}
    </g>
  );
};

/* ---------- Mur, panneaux, sous-titres ---------- */
/** Fond noir commun : halo bleu nuit et vignette fixes, briques très sombres qui suivent la caméra. */
export const Mur: React.FC<{cx: number; cy: number}> = ({cx, cy}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="nuit" x1={0} y1={0} x2={0} y2={1}>
        <stop offset="0" stopColor="#05070B" />
        <stop offset="1" stopColor="#0B111C" />
      </linearGradient>
      <radialGradient id="halo" cx="0.5" cy="0.42" r="0.6">
        <stop offset="0" stopColor="#16233A" stopOpacity={0.75} />
        <stop offset="1" stopColor="#16233A" stopOpacity={0} />
      </radialGradient>
      <pattern id="briques" width={240} height={160} patternUnits="userSpaceOnUse" patternTransform={`translate(${(-cx % 240).toFixed(1)} ${(-cy % 160).toFixed(1)})`}>
        <path d="M0 2H240M0 82H240M2 0V80M122 82V160" stroke="#8FA6CC" strokeOpacity={0.055} strokeWidth={3} />
      </pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#nuit)" />
    <rect width={1080} height={1920} fill="url(#halo)" />
    <rect width={1080} height={1920} fill="url(#briques)" />
  </svg>
);
export const VignetteMur: React.FC = () => <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 78% 62% at 50% 46%, transparent 55%, rgba(2,3,6,0.78) 100%)'}} />;

/** Un morceau du mur (1080 x 1920) décalé de (dx, dy) à l'écran, avec un zoom léger. */
export const Panneau: React.FC<{dx: number; dy: number; zoom: number; children: React.ReactNode}> = ({dx, dy, zoom, children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: '540px 760px'}}>
    <g filter="url(#craie)">{children}</g>
  </svg>
);

/** Sous-titres mot à mot, monospace grasse, au-dessus des 380 derniers pixels. */
export const SousTitres: React.FC<{mots: Mot[]; phrases: {debut: number; or?: string[]; rouge?: string[]; vert?: string[]}[]; fin: number}> = ({mots, phrases, fin}) => {
  const t = useT();
  const i = phrases.reduce((k, ph, j) => (t >= mots[ph.debut].s - 0.05 ? j : k), -1);
  if (i < 0) return null;
  const ph = phrases[i];
  const f = i + 1 < phrases.length ? phrases[i + 1].debut : mots.length;
  if (i + 1 === phrases.length && t > fin) return null;
  const g: {t: string; s: number}[] = [];
  let pre = '';
  mots.slice(ph.debut, f).forEach((m) => {
    if (m.t === '«') pre = '«\u00a0';
    else if (!norm(m.t) && g.length) g[g.length - 1].t += '\u00a0' + m.t;
    else {
      g.push({t: pre + m.t, s: m.s});
      pre = '';
    }
  });
  return (
    <div style={{position: 'absolute', left: 60, width: 960, bottom: 392, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', textWrap: 'balance', fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 50, lineHeight: '66px', textTransform: 'uppercase', color: '#F2F5F8', textShadow: '0 0 14px #05070B, 0 0 6px #05070B, 0 3px 0 #05070B'}}>
        {g.map((m, k) => {
          const n = norm(m.t);
          const c = ph.or?.includes(n) ? P.or : ph.rouge?.includes(n) ? P.rouge : ph.vert?.includes(n) ? P.vert : undefined;
          return (
            <span key={k} style={{opacity: av(t, m.s - 0.05, 0.08), color: c}}>
              {k ? ' ' : ''}
              {m.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};
