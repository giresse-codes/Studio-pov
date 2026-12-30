import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp} from '../../lib/anim';
import {TON, TraitCraie as T} from '../CraieTableau';
import {Mot} from '../sos-02/Dessins';

/* Dessins à la craie de sos#3 : la boulangerie-serveur. Centrés sur (0,0), tracés à partir de l'image d. */
type P = {x: number; y: number; e?: number; d?: number; rot?: number; children?: React.ReactNode};
export const G: React.FC<P> = ({x, y, e = 1, rot = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>{children}</g>;
const FOND = '#17352d';

/** Flammes redessinées 12 fois par seconde ; base en y = 0, largeur l, hauteur h */
export const Flammes: React.FC<P & {l: number; h: number; n?: number; ep?: number}> = ({x, y, e, d = -99, l, h, n = 4, ep = 11}) => {
  const f = useCurrentFrame();
  const p = clamp((f - d) / 7), k = Math.floor(f / 2.5);
  if (p <= 0) return null;
  const langue = (i: number, r: number) => {
    const pas = l / n, c = -l / 2 + pas * (i + 0.5), w = pas * 1.1 * r;
    const H = h * p * r * (0.72 + 0.28 * Math.sin(k * 1.7 + i * 2.3)) * (i % 2 ? 1 : 0.8), s = pas * 0.3 * Math.sin(k * 1.1 + i * 1.9);
    return `M${c - w / 2} 0C${c - w * 0.8} ${-H * 0.42} ${c - w * 0.05 + s} ${-H * 0.5} ${c + s} ${-H}C${c + w * 0.12 + s} ${-H * 0.6} ${c + w * 0.8} ${-H * 0.42} ${c + w / 2} 0Z`;
  };
  return (
    <G x={x} y={y} e={e}>
      {Array.from({length: n}, (_, i) => <path key={i} d={langue(i, 1)} fill={TON.rouge} fillOpacity={0.3} stroke={TON.rouge} strokeWidth={ep} strokeLinejoin="round" />)}
      {Array.from({length: n}, (_, i) => <path key={i} d={langue(i, 0.5)} fill={TON.jaune} fillOpacity={0.45} stroke={TON.jaune} strokeWidth={ep * 0.7} strokeLinejoin="round" />)}
    </G>
  );
};
export const Fumee: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame() - d;
  return <G x={x} y={y} e={e}>{f > 0 && [0, 1, 2].map((i) => { const u = ((f / 34 + i / 3) % 1); return <path key={i} d="M-56 24C-96 24-94-24-58-24C-54-66 4-70 16-38C46-58 82-26 62 2C74 22 52 26 40 24Z" fill="none" stroke={TON.blanc} strokeWidth={8} opacity={0.75 * Math.sin(u * Math.PI)} transform={`translate(${26 * Math.sin(u * 5 + i)} ${-190 * u}) scale(${0.5 + u * 0.8})`} />; })}</G>;
};

/** Le boulanger : toque, moustache, tablier. ko = évanoui. bras : levés en « je sais pas », croisés, ou tendus */
export const Boulanger: React.FC<P & {ko?: boolean; h?: number; bras?: 'hausse' | 'croise' | 'tend'; sansToque?: boolean}> = ({x, y, e, rot, d = 0, ko, h = 1, bras, sansToque}) => (
  <G x={x} y={y} e={e} rot={rot}>
    <T d="M0-72A72 72 0 1 0 1-72" debut={d} duree={5} ep={9} />
    {!sansToque && <Toque x={0} y={0} d={d + 2} />}
    {ko ? <T d="M-42-22L-14 6M-14-22L-42 6M14-22L42 6M42-22L14 6" debut={d + 5} duree={5} ep={10} /> : <T d="M-26-12V4M26-12V4" debut={d + 5} duree={3} ep={12} />}
    <T d="M0 22C-16 8-44 12-54 28C-36 38-12 36 0 24C12 36 36 38 54 28C44 12 16 8 0 22Z" debut={d + 6} duree={4} c="jaune" ep={8} />
    <T d={ko ? 'M-16 50Q0 36 16 50Q0 66-16 50Z' : `M-20 46Q0 ${46 + 18 * h} 20 46`} debut={d + 8} duree={3} ep={8} />
    <T d="M-40 74C-92 92-104 140-106 250H106C104 140 92 92 40 74" debut={d + 5} duree={7} ep={9} />
    <T d="M-56 86V250M56 86V250M-56 150H56" debut={d + 9} duree={5} ep={7} />
    {bras === 'hausse' && <T d="M-98 130C-150 160-190 130-196 60M-196 60L-226 40M-196 60L-200 24M-196 60L-168 36M98 130C150 160 190 130 196 60M196 60L226 40M196 60L200 24M196 60L168 36" debut={d + 9} duree={7} ep={10} />}
    {bras === 'croise' && <><path d="M-110 150H110V214H-110Z" fill={FOND} /><T d="M-104 130C-130 200-60 214 84 176M104 130C130 200 60 214-84 176" debut={d + 9} duree={6} ep={12} /></>}
    {bras === 'tend' && <T d="M98 130C150 176 190 170 250 150" debut={d + 8} duree={5} ep={11} />}
  </G>
);
export const Toque: React.FC<P> = ({x, y, e, rot, d = 0}) => <G x={x} y={y} e={e} rot={rot}><T d="M-62-58H62V-102H-62ZM-58-102C-134-128-106-214-46-196C-30-238 30-238 46-196C106-214 134-128 58-102" debut={d} duree={7} ep={9} /></G>;
export const PainCraie: React.FC<P> = ({x, y, e, rot, d = -99}) => <G x={x} y={y} e={e} rot={rot}><T d="M-120 0C-124-54-60-62 0-62S124-54 120 0C116 44 60 48 0 48S-116 44-120 0Z" debut={d} duree={7} c="jaune" ep={11} /><T d="M-66 14L-40-34M-12 16L14-36M42 14L68-32" debut={d + 5} duree={5} c="jaune" ep={9} /></G>;

/** Porte ouverte : derrière, un mur de briques ou une cuisine en feu. sens -1 : gonds à droite */
export const PorteSur: React.FC<P & {quoi: 'mur' | 'feu'; n: string; ouvre?: number; sens?: 1 | -1}> = ({x, y, e, quoi, n, ouvre = -4, sens = 1}) => {
  const f = useCurrentFrame();
  const p = clamp((f - ouvre) / 9), k = 1 - 1.16 * (1 - (1 - p) ** 3);
  const c = quoi === 'mur' ? 'jaune' : 'rouge';
  return (
    <G x={x} y={y} e={e}>
      <path d="M-180 330V-300H180V330Z" fill={quoi === 'mur' ? '#2a2620' : '#4a1712'} opacity={0.75} />
      {quoi === 'mur' ? (
        <>{Array.from({length: 9}, (_, r) => <path key={r} d={`M-176 ${-230 + r * 70}H176${[0, 1, 2].map((q) => { const X = -176 + (r % 2 ? 60 : 0) + q * 120 + 60; return X < 176 ? `M${X} ${-230 + r * 70}V${-300 + r * 70}` : ''; }).join('')}`} stroke="#e0a184" strokeWidth={8} fill="none" />)}</>
      ) : (
        <><path d="M-60 330V110H150V330M-20 160H110V260H-20Z" stroke={TON.blanc} strokeWidth={9} fill="none" /><Flammes x={45} y={256} l={120} h={90} n={2} ep={7} /><Flammes x={30} y={112} l={260} h={330} n={3} /><Flammes x={20} y={330} l={330} h={150} n={4} /></>
      )}
      <path d="M-190 334V-310H190V334M-240 334H240" stroke={TON.blanc} strokeWidth={13} fill="none" strokeLinecap="round" />
      <g transform={`scale(${sens} 1) translate(-184 0) scale(${k} 1) skewY(${-p * 40 * Math.max(0, -k)})`}>
        <path d="M0 330V-300H360V330Z" fill={FOND} stroke={TON.blanc} strokeWidth={12} /><path d="M60-240H300V-40H60ZM60 40H300V260H60Z" stroke={TON.blanc} strokeWidth={9} fill="none" /><circle cx={326} cy={10} r={15} fill={TON.jaune} />
      </g>
      <Mot x={0} y={-350} t={n} taille={150} c={c} />
    </G>
  );
};

/** Ticket de la boulangerie */
export const Ticket: React.FC<P & {n?: string; dn?: number; c?: keyof typeof TON; titre?: string; tn?: number}> = ({x, y, e, rot, d = 0, n, dn = 0, c = 'rouge', titre = 'TON NUMÉRO', tn = 230}) => (
  <G x={x} y={y} e={e} rot={rot}>
    <path d="M-260-250H260V230L220 270L180 230L140 270L100 230L60 270L20 230L-20 270L-60 230L-100 270L-140 230L-180 270L-220 230L-260 270Z" fill={FOND} opacity={0.9} />
    <T d="M-260 270V-250H260V230L220 270L180 230L140 270L100 230L60 270L20 230L-20 270L-60 230L-100 270L-140 230L-180 270L-220 230L-260 270Z" debut={d} duree={10} ep={12} />
    <Mot x={0} y={-150} t={titre} taille={72} d={d + 5} /><T d="M-200-110H200" debut={d + 9} duree={4} ep={7} />
    {n && <Mot x={0} y={110} t={n} taille={tn} d={dn} c={c} />}
  </G>
);
export const Loupe: React.FC<P & {c?: string}> = ({x, y, e, rot, c = TON.jaune}) => <G x={x} y={y} e={e} rot={rot}><path d="M-70 0A70 70 0 1 0 70 0A70 70 0 1 0-70 0M50 50L128 134" fill="none" stroke={c} strokeWidth={17} strokeLinecap="round" /></G>;
export const Cadenas: React.FC<P & {ferme: number}> = ({x, y, e, d = 0, ferme}) => {
  const f = useCurrentFrame();
  const p = clamp((f - ferme) / 4), r = f > ferme + 4 ? 5 * Math.exp(-(f - ferme - 4) / 5) * Math.sin((f - ferme) * 2) : 0;
  return <G x={x} y={y} e={e} rot={r}><g transform={`translate(0 ${-54 * (1 - p)})`}><T d="M-90 0V-90C-90-210 90-210 90-90V0" debut={d} duree={7} ep={20} /></g><path d="M-150-10H150V210H-150Z" fill={FOND} /><T d="M-150-10H150V210H-150Z" debut={d + 3} duree={8} c="jaune" ep={14} /><T d="M0 76A24 24 0 1 0 1 76M0 122V164" debut={d + 9} duree={4} c="jaune" ep={13} /></G>;
};
/** Étagère vide, avec une toile d'araignée */
export const Etagere: React.FC<P> = ({x, y, e, d = 0}) => <G x={x} y={y} e={e}><T d="M-170-230H170V230H-170ZM-170-80H170M-170 75H170" debut={d} duree={10} ep={10} /><T d="M170-230C120-200 90-190 60-230M170-150C100-160 60-180 20-230M170-230L70-140" debut={d + 9} duree={7} ep={5} /></G>;
/** Une bonne nuit : lit, lune, zzz */
export const Dodo: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame();
  return (
    <G x={x} y={y} e={e}>
      <T d="M-360-90V230M-360 150H360V230M360 150V30" debut={d} duree={8} ep={13} />
      <T d="M-330 60H-150V140H-330Z" debut={d + 3} duree={5} ep={9} /><T d="M-240-60A66 66 0 1 0-239-60" debut={d + 4} duree={5} ep={9} />
      <T d="M-280 0Q-264 14-250 0M-228 0Q-212 14-198 0M-252 34Q-238 46-224 34" debut={d + 7} duree={4} ep={9} />
      <g transform={`translate(0 ${6 * Math.sin(f / 9)})`}><T d="M-170 146C-160 40-60 20 40 34S330 30 350 146" debut={d + 5} duree={8} c="jaune" ep={11} /></g>
      <T d="M230-360A110 110 0 1 0 330-200A90 90 0 0 1 230-360Z" debut={d + 2} duree={8} c="jaune" ep={11} />
      {[0, 1, 2].map((i) => { const u = ((f / 40 + i / 3) % 1); return <g key={i} opacity={f > d + 10 ? Math.sin(u * Math.PI) : 0}><Mot x={-150 + 130 * u} y={-110 - 200 * u} t="z" taille={60 + 70 * u} /></g>; })}
    </G>
  );
};
/** Le serveur tient son journal */
export const Journal: React.FC<P & {ecrit: number}> = ({x, y, e, rot, d = 0, ecrit}) => (
  <G x={x} y={y} e={e} rot={rot}>
    <path d="M-250-300H250V300H-250Z" fill={FOND} /><T d="M-250-300H250V300H-250ZM-190-300V300" debut={d} duree={9} ep={12} />
    {[-220, -110, 0, 110, 220].map((q, i) => <T key={q} d={`M-280 ${q}H-220`} debut={d + 4 + i} duree={3} ep={11} />)}
    <Mot x={32} y={-190} t="JOURNAL" taille={86} d={d + 4} c="jaune" />
    {['200', '200', '404', '500'].map((n, i) => <React.Fragment key={i}><Mot x={-150} y={-70 + i * 96} t={n} taille={70} d={ecrit + i * 5} c={n === '200' ? 'blanc' : 'rouge'} ancre="start" /><T d={`M10 ${-94 + i * 96}H${[190, 150, 200, 170][i]}`} debut={ecrit + 2 + i * 5} duree={4} c={n === '200' ? 'blanc' : 'rouge'} ep={9} /></React.Fragment>)}
  </G>
);
/** L'IA et sa boule de cristal ; barre : on lui retire */
export const Devin: React.FC<P & {barre: number}> = ({x, y, e, d = 0, barre}) => {
  const f = useCurrentFrame();
  return (
    <G x={x} y={y} e={e}>
      <T d="M-170-330H170V-110H-170ZM0-330V-400M-22-420A22 22 0 1 0 22-420A22 22 0 1 0-22-420" debut={d} duree={8} ep={11} />
      <T d="M-80-250V-210M80-250V-210M-50-160H50" debut={d + 6} duree={4} ep={14} />
      <T d="M-170-90C-260-60-260 60-190 110M170-90C260-60 260 60 190 110" debut={d + 5} duree={6} ep={12} />
      <T d="M-140 120A140 140 0 1 1 140 120A140 140 0 1 1-140 120M-110 262L-140 320H140L110 262" debut={d + 4} duree={9} c="jaune" ep={12} />
      <g opacity={0.6 + 0.4 * Math.sin(f / 4)}><Mot x={0} y={166} t="???" taille={110} d={d + 9} c="jaune" /></g>
      <T d="M-190-20L190 300" debut={barre} duree={4} c="rouge" ep={28} /><T d="M190-20L-190 300" debut={barre + 4} duree={4} c="rouge" ep={28} />
    </G>
  );
};
