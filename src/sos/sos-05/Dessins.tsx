import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {MONO} from '../../lib/fonts';
import {TON, TraitCraie as T} from '../CraieTableau';
import {Mot} from '../sos-02/Dessins';
import {G} from '../sos-03/Dessins';

/* Dessins à la craie de sos#5 : la main, l'éponge, le cahier, la base (cylindre), la table. */
type P = {x: number; y: number; e?: number; d?: number; rot?: number; children?: React.ReactNode};
const FOND = '#17352d';

/** 30 commandes en trois colonnes ; l'éponge passe trois fois. de : image de départ de l'éponge */
const PROD = ['pain', 'tarte', 'baguette', 'flan', 'éclair', 'brioche'];
export const ListeEffacee: React.FC<{de: number; passe?: number}> = ({de, passe = 9}) => {
  const u = Math.max(0, (useCurrentFrame() - de) / passe), k = Math.min(2, Math.floor(u)), v = u >= 3 ? 1 : u - k, x0 = 40, x1 = 930;
  const X = (i: number, q: number) => (i % 2 ? x1 - (x1 - x0) * q : x0 + (x1 - x0) * q), Y = (i: number) => 790 + i * 200;
  const sx = X(k, v), sy = Y(k) + 26 * Math.sin(u * 9);
  const efface = (x: number, r: number) => { const g = r < 4 ? 0 : r < 7 ? 1 : 2; return g < k || (g === k && (g % 2 ? x > sx - 40 : x < sx + 40)) || u >= 3; };
  return (
    <g>
      {Array.from({length: 30}, (_, i) => { const c = Math.floor(i / 10), r = i % 10, x = 62 + c * 294, y = 726 + r * 62; return efface(x + 100, r) ? null : <text key={i} x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={41} fill={TON.blanc} style={{whiteSpace: 'pre'}}><tspan fill={TON.jaune}>{String(i + 1).padStart(2, ' ')}</tspan> {PROD[(i * 5 + c) % 6]}</text>; })}
      {[0, 1, 2].map((i) => i <= k && <path key={i} d={`M${X(i, 0)} ${Y(i)}L${i < k ? X(i, 1) : sx} ${Y(i) + 8}`} stroke="#dfe9e2" strokeWidth={170} strokeLinecap="round" opacity={0.09} />)}
      {u < 3.2 && <g transform={`translate(${sx} ${sy + Math.max(0, u - 3) * 900}) rotate(${-12 + 10 * Math.sin(u * 8)})`}><path d="M-150-90Q-160-104-140-108H140Q160-104 152-88V84Q156 104 138 106H-138Q-158 104-152 86Z" fill="#e9b93c" stroke="#fff0b8" strokeWidth={10} /><path d="M-150 44H152V84Q156 104 138 106H-138Q-158 104-152 86Z" fill="#4f8f5a" />{[[-90, -50, 17], [-20, -66, 11], [60, -40, 19], [110, -70, 10], [-50, 0, 12], [20, 4, 15], [104, 8, 12], [-118, 8, 9]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#b98518" />)}</g>}
    </g>
  );
};
/** Main ouverte, avec ce qu'on a écrit dessus ; encre 1 à 0 */
export const Main: React.FC<P & {encre?: number; dt?: number}> = ({x, y, e, rot, d = 0, encre = 1, dt = -99}) => (
  <G x={x} y={y} e={e} rot={rot}>
    <T d="M-120 430C-120 330-170 260-190 180C-210 100-300 40-320-20C-330-60-280-80-250-50C-210-10-190 10-170 20L-190-220C-194-270-126-276-120-228L-104-30L-92-300C-90-350-20-350-20-300L-14-36L14-282C20-330 86-324 82-276L64-20L108-200C122-246 182-232 172-184L136 60C126 180 130 250 110 320L112 430" debut={d} duree={13} ep={12} />
    <g opacity={encre} transform={`translate(0 ${40 * (1 - encre)}) scale(1 ${1 + 0.5 * (1 - encre)})`}><Mot x={-22} y={130} t="30" taille={130} d={dt} c="jaune" /><Mot x={-22} y={196} t="commandes" taille={50} d={dt + 3} c="jaune" /></g>
  </G>
);
/** Robinet, eau qui coule */
export const Robinet: React.FC<P & {ouvre: number; h?: number}> = ({x, y, e, d = 0, ouvre, h = 330}) => {
  const f = useCurrentFrame(), k = Math.floor(f / 2.5), p = clamp((f - ouvre) / 5);
  return <G x={x} y={y} e={e}><T d="M320-120H60C-20-120-50-80-50 0H50C50-20 60-30 80-30H320M130-120V-180M70-186H190" debut={d} duree={8} ep={13} />{p > 0 && [-34, -12, 12, 34].map((q, i) => <path key={i} d={`M${q} 14Q${q + 10 * Math.sin(k + i * 2)} ${h * p * 0.5} ${q + 14 * Math.sin(k * 1.3 + i)} ${h * p}`} stroke="#9fd8ef" strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={`${50 + i * 9} 16`} strokeDashoffset={-f * 22} />)}{p >= 1 && [0, 1, 2, 3, 4].map((i) => { const u = ((f / 9 + i / 5) % 1), s = i % 2 ? 1 : -1; return <circle key={i} cx={s * (30 + 130 * u)} cy={h - 90 * Math.sin(u * Math.PI) + 40 * u} r={10} fill="#9fd8ef" opacity={1 - u} />; })}</G>;
};
export const Fleche: React.FC<P & {tour?: number; c?: keyof typeof TON}> = ({x, y, e, d = 0, tour = 0, c = 'jaune'}) => <G x={x} y={y} e={e} rot={tour}><T d="M124-60A138 138 0 1 0 136 30M136-150V-52H38" debut={d} duree={9} c={c} ep={24} /></G>;
/** Cahier fermé, puis ouvert */
export const Cahier: React.FC<P> = ({x, y, e, rot, d = 0}) => <G x={x} y={y} e={e} rot={rot}><path d="M-230-300H230V300H-230Z" fill={FOND} opacity={useCurrentFrame() > d ? 1 : 0} /><T d="M-230-300H230V300H-230ZM-160-300V300" debut={d} duree={9} ep={13} />{[-220, -110, 0, 110, 220].map((q, i) => <T key={q} d={`M-262 ${q}H-196`} debut={d + 4 + i} duree={3} ep={12} />)}<T d="M-90-190H170V-20H-90Z" debut={d + 6} duree={6} c="jaune" ep={11} /><Mot x={40} y={-82} t="cahier" taille={64} d={d + 9} c="jaune" /></G>;
/** La base : un cylindre. Visage et bras facultatifs */
export const Base: React.FC<P & {visage?: boolean; muscles?: boolean; c?: keyof typeof TON}> = ({x, y, e, rot, d = 0, visage, muscles, c = 'vert'}) => {
  const f = useCurrentFrame(), b = muscles ? 7 * Math.sin(f / 3) : 0;
  return (
    <G x={x} y={y} e={e} rot={rot}>
      <path d="M-200-220A200 66 0 0 1 200-220V230A200 66 0 0 1-200 230Z" fill={FOND} opacity={f > d ? 1 : 0} />
      <T d="M-200-220A200 66 0 1 0 200-220A200 66 0 1 0-200-220M-200-220V230A200 66 0 0 0 200 230V-220" debut={d} duree={10} c={c} ep={14} /><T d="M-200-70A200 66 0 0 0 200-70M-200 80A200 66 0 0 0 200 80" debut={d + 7} duree={7} c={c} ep={11} />
      {visage && <><T d="M-74 36V66M74 36V66" debut={d + 9} duree={3} ep={18} /><T d="M-62 186Q0 246 62 186" debut={d + 10} duree={4} ep={14} /></>}
      {muscles && <g transform={`translate(0 ${b})`}><T d="M-200 40C-300 60-350 20-330-60C-320-110-250-120-240-70M-330-50C-300-20-280-20-252-34M200 40C300 60 350 20 330-60C320-110 250-120 240-70M330-50C300-20 280-20 252-34" debut={d + 8} duree={7} ep={15} /></g>}
    </G>
  );
};
export const Grille: React.FC<P & {vide?: boolean}> = ({x, y, e, rot, d = 0, vide}) => <G x={x} y={y} e={e} rot={rot}><path d="M-130-100H130V100H-130Z" fill={FOND} opacity={vide ? 0 : 1} /><T d="M-130-100H130V100H-130ZM-130-40H130M-130 30H130M-44-100V100M44-100V100" debut={d} duree={8} c="jaune" ep={11} /></G>;
/** Poisson rouge dans son bocal */
export const Poisson: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame(), a = f / 13, s = Math.cos(a) >= 0 ? 1 : -1;
  return <G x={x} y={y} e={e}><T d="M-120-240H120M-104-240C-104-200-250-170-250 10C-250 160-150 240-90 240H90C150 240 250 160 250 10C250-170 104-200 104-240" debut={d} duree={10} ep={12} /><T d="M-222-90Q-170-112-118-90T-14-90T90-90T222-90" debut={d + 6} duree={6} ep={8} /><g transform={`translate(${96 * Math.sin(a)} ${50 + 12 * Math.sin(a * 2)}) scale(${s} 1)`}><T d="M92 0C60-62-30-62-72 0C-30 62 60 62 92 0ZM-68 0L-134-52Q-116 0-134 52Z" debut={d + 6} duree={7} c="rouge" ep={12} /><circle cx={50} cy={-10} r={8} fill={TON.blanc} /></g>{[0, 1, 2].map((i) => { const u = ((f / 45 + i / 3) % 1); return <circle key={i} cx={130 + 10 * Math.sin(u * 9)} cy={30 - 110 * u} r={9 + i * 2} fill="none" stroke={TON.blanc} strokeWidth={5} opacity={Math.sin(u * Math.PI)} />; })}</G>;
};

/** La table « commandes » du script, 864 de large. */
const COL = [{x: 54, l: 104}, {x: 158, l: 232}, {x: 390, l: 300}, {x: 690, l: 228}], TETE = ['id', 'client', 'produit', 'prix'], LIG = [['1', 'Paul', 'baguette', '1.20'], ['2', 'Awa', 'tarte', '18.00']];
export type Cible = {l?: number; c?: number; d: number; f?: number};
export const TableBase: React.FC<{y?: number; entete: number; lignes: [number, number]; cibles?: Cible[]; pale?: boolean}> = ({y = 500, entete, lignes, cibles = [], pale}) => {
  const f = useCurrentFrame(), H = 150, act = [...cibles].reverse().find((q) => f >= q.d && f < (q.f ?? 1e9));
  const vif = (l: number, c: number) => !act || (act.l === undefined || act.l === l) && (act.c === undefined || act.c === c);
  const mot = (t: string, l: number, c: number, d: number, coul: keyof typeof TON) => <g key={`${l}-${c}`} opacity={vif(l, c) ? 1 : pale === false ? 1 : 0.32}><Mot x={COL[c].x + 20} y={y + l * H + 96} t={t} taille={l ? 56 : 54} d={d} c={act && vif(l, c) ? 'jaune' : coul} ancre="start" /></g>;
  return (
    <>
      <T d={`M54 ${y}H918V${y + 3 * H}H54ZM54 ${y + H}H918`} debut={entete} duree={9} ep={10} /><T d={`M54 ${y + 2 * H}H918${COL.slice(1).map((c) => `M${c.x} ${y}V${y + 3 * H}`).join('')}`} debut={entete + 5} duree={9} ep={7} />
      {TETE.map((t, c) => mot(t, 0, c, entete + 4 + c * 3, 'vert'))}{LIG.map((r, l) => r.map((t, c) => mot(t, l + 1, c, lignes[l] + c * 3, 'blanc')))}
      {act && (act.l !== undefined && act.c === undefined ? <T d={`M40 ${y + act.l * H + 6}H932V${y + (act.l + 1) * H - 6}H40Z`} debut={act.d} duree={6} c="jaune" ep={15} /> : act.c !== undefined ? <T key={act.c} d={`M${COL[act.c].x + 4} ${y - 14}H${COL[act.c].x + COL[act.c].l - 4}V${y + 3 * H + 14}H${COL[act.c].x + 4}Z`} debut={act.d} duree={5} c="jaune" ep={15} /> : null)}
    </>
  );
};
/** L'IA qui jure que c'est fait */
export const Jure: React.FC<P> = ({x, y, e, d = 0}) => { const f = useCurrentFrame(); return <G x={x} y={y} e={e}><T d="M-170-200H170V40H-170ZM0-200V-270M-22-290A22 22 0 1 0 22-290A22 22 0 1 0-22-290M-120 40V230H120V40" debut={d} duree={9} ep={12} /><T d="M-90-120Q-66-150-42-120M42-120Q66-150 90-120M-60-40Q0 20 60-40" debut={d + 6} duree={5} ep={14} /><T d="M-120 100C-210 110-230 40-206-10" debut={d + 7} duree={4} ep={12} /><g transform={`rotate(${4 * Math.sin(f / 4)} 120 100)`}><T d="M120 100L190 60" debut={d + 9} duree={4} ep={12} /></g></G>; };
export const Tick: React.FC<P & {non?: boolean}> = ({x, y, e, d = 0, non}) => { const p = prog(useCurrentFrame(), d, 4, Easing.out(Easing.quad)); return p > 0 ? <G x={x} y={y} e={e}>{non ? <><T d="M-50-50L50 50" debut={d} duree={3} c="rouge" ep={26} /><T d="M50-50L-50 50" debut={d + 3} duree={3} c="rouge" ep={26} /></> : <T d="M-56 0L-14 44L62-50" debut={d} duree={5} c="vert" ep={26} />}</G> : null; };
