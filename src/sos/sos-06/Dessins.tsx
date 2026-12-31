import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {clamp, prog} from '../../lib/anim';
import {MONO} from '../../lib/fonts';
import {TON, TraitCraie as T} from '../CraieTableau';
import {Mot} from '../sos-02/Dessins';
import {G} from '../sos-03/Dessins';

/* Dessins à la craie de sos#6 : les lignes-dominos, le coiffeur, la tasse, le coffre, les lunettes. */
type P = {x: number; y: number; e?: number; d?: number; rot?: number; children?: React.ReactNode};
type C = keyof typeof TON;
const FOND = '#17352d';
export const CLIENTS: [string, string][] = [['5', 'Awa'], ['6', 'Paul'], ['7', 'Marc'], ['8', 'Lina'], ['9', 'Sam'], ['10', 'Rose']];

/** Lignes de la table ; tombe(i) = image de chute (Infinity : reste debout) */
export const Lignes: React.FC<{y: number; h?: number; lignes?: string[][]; cols?: number[]; tombe?: (i: number) => number; ecrit?: (i: number) => number; couleur?: (i: number, c: number) => C; vif?: number; glisse?: boolean; x?: number; l?: number; taille?: number}> = ({y, h = 88, lignes = CLIENTS, cols = [30, 200], tombe = () => Infinity, ecrit = () => -99, couleur = (_, c) => (c ? 'blanc' : 'jaune'), vif, glisse, x = 54, l = 864, taille = 58}) => {
  const f = useCurrentFrame();
  return (
    <>
      {lignes.map((r, i) => {
        const u = Math.max(0, f - tombe(i)), a = Math.min(1, u / 9), yy = y + i * h, g = Math.max(0, u - 5);
        if (g > 34 || f < ecrit(i)) return null;
        return (
          <g key={i} transform={glisse ? `translate(${x + u * u * 9} ${yy})` : `translate(${x + 8 * a} ${yy + g * g * 1.9}) rotate(${82 * a * a + g * 1.6} 0 ${h - 12})`} opacity={glisse ? clamp((16 - u) / 6) : clamp((40 - g) / 10)}>
            <path d={`M0 0H${l}V${h - 12}H0Z`} fill={FOND} opacity={0.9} /><T d={`M0 0H${l}V${h - 12}H0Z`} debut={ecrit(i)} duree={6} c={vif === i ? 'jaune' : 'blanc'} ep={vif === i ? 14 : 7} />
            {r.map((t, c) => <Mot key={c} x={cols[c]} y={h - 12 - (h - 12 - taille * 0.72) / 2} t={t} taille={taille} d={ecrit(i) + 2 + c * 2} c={couleur(i, c)} ancre="start" />)}
          </g>
        );
      })}
    </>
  );
};
/** Trou clignotant dans le code */
export const Trou: React.FC<P & {l: number; h: number}> = ({x, y, l, h, d = 0}) => { const f = useCurrentFrame(); return <g opacity={0.65 + 0.35 * Math.sin(f / 3)}><T d={`M${x} ${y}H${x + l}V${y + h}H${x}Z`} debut={d} duree={7} c="rouge" ep={14} /><Mot x={x + l / 2} y={y + h * 0.76} t="?" taille={h * 0.8} d={d + 5} c="rouge" /></g>; };
export const Tasse: React.FC<P> = ({x, y, e, d = 0}) => { const f = useCurrentFrame(); return <G x={x} y={y} e={e}><T d="M-170-90H150C150 60 100 130 30 140H-50C-120 130-170 60-170-90ZM146-50C240-70 240 60 116 50M-230 176H210" debut={d} duree={10} ep={13} /><T d="M-40-90V20M-76 20H-4V92H-76Z" debut={d + 7} duree={5} c="jaune" ep={10} />{[-90, 0, 80].map((q, i) => <path key={i} d={`M${q}-130Q${q + 26 * Math.sin(f / 9 + i)}-170 ${q}-210T${q}-280`} stroke={TON.blanc} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.55} />)}</G>; };
/** Client chez le coiffeur. coupe : image où les cheveux tombent */
export const Coiffe: React.FC<P & {coupe?: number}> = ({x, y, e, d = 0, coupe = Infinity}) => {
  const f = useCurrentFrame(), u = Math.max(0, f - coupe), chute = u * u * 0.9, ras = u > 0;
  return (
    <G x={x} y={y} e={e}>
      <T d="M0-130A130 130 0 1 0 1-130" debut={d} duree={8} ep={13} /><T d="M-230 400C-220 230-120 170 0 170S220 230 230 400" debut={d + 3} duree={7} c="jaune" ep={13} />
      {ras ? <><T d="M-46-10A16 16 0 1 0-45-10M46-10A16 16 0 1 0 47-10" debut={coupe} duree={4} ep={10} /><T d="M-22 74A24 20 0 1 0 22 74A24 20 0 1 0-22 74" debut={coupe + 2} duree={4} ep={11} /><T d="M-30-128Q-24-176-52-192M10-130Q6-190 34-200" debut={coupe + 3} duree={4} ep={11} /></> : <><T d="M-46-16V10M46-16V10" debut={d + 5} duree={3} ep={15} /><T d="M-46 56Q0 96 46 56" debut={d + 6} duree={3} ep={11} /></>}
      <g transform={`translate(0 ${chute}) rotate(${u * 1.5})`} opacity={clamp((26 - u) / 8)}><path d="M-146 20C-230-40-190-160-120-160C-110-240 0-250 20-200C90-250 170-190 150-130C210-90 200 0 146 20C150-50 110-86 60-76C10-50-60-60-90-80C-130-60-150-20-146 20Z" fill={FOND} /><T d="M-146 20C-230-40-190-160-120-160C-110-240 0-250 20-200C90-250 170-190 150-130C210-90 200 0 146 20C150-50 110-86 60-76C10-50-60-60-90-80C-130-60-150-20-146 20Z" debut={d + 4} duree={9} ep={13} /></g>
    </G>
  );
};
export const Ciseaux: React.FC<P & {vite?: boolean}> = ({x, y, e, rot, d = 0, vite}) => { const f = useCurrentFrame(), a = 16 + 14 * Math.sin(f / (vite ? 1.2 : 2.6)); return <G x={x} y={y} e={e} rot={rot}>{[1, -1].map((s) => <g key={s} transform={`scale(1 ${s}) rotate(${a})`}><T d="M0 0L-250-14L-230 16L0 14L90 30A56 44 0 1 0 100 22" debut={d} duree={7} c="rouge" ep={13} /></g>)}<circle r={13} fill={TON.blanc} /></G>; };
/** Paire de lunettes géante, les pupilles parcourent la ligne */
export const Lunettes: React.FC<P> = ({x, y, e, d = 0}) => { const f = useCurrentFrame(), a = 62 * Math.sin(f / 7), c = f % 40 > 36; return <G x={x} y={y} e={e}><T d="M-60 0A150 150 0 1 0-60 1M60 0A150 150 0 1 1 60 1M-60-20Q0-60 60-20M-356-40L-420-80M356-40L420-80" debut={d} duree={10} ep={16} />{f > d + 7 && [-208, 208].map((q) => c ? <path key={q} d={`M${q - 60} 0H${q + 60}`} stroke={TON.jaune} strokeWidth={18} strokeLinecap="round" /> : <circle key={q} cx={q + a} cy={14} r={48} fill={TON.jaune} />)}</G>; };
/** Coffre-fort ; ferme : image où la porte se verrouille */
export const Coffre: React.FC<P & {ferme?: number}> = ({x, y, e, d = 0, ferme = Infinity}) => { const f = useCurrentFrame(), k = prog(f, ferme, 10, Easing.out(Easing.back(1.4))); return <G x={x} y={y} e={e}><path d="M-220-220H220V220H-220Z" fill={FOND} opacity={f > d ? 1 : 0} /><T d="M-220-220H220V220H-220ZM-170 220V262H-100V220M100 220V262H170V220" debut={d} duree={9} ep={14} />{f >= ferme && <><path d="M-176-176H176V176H-176Z" fill={FOND} /><T d="M-176-176H176V176H-176Z" debut={ferme} duree={4} c="vert" ep={11} /><g transform={`rotate(${200 * k})`}><T d="M0-84A84 84 0 1 0 1-84M0-118V118M-118 0H118" debut={ferme + 1} duree={5} c="vert" ep={14} /></g></>}</G>; };
/** Le robot sifflote, regard ailleurs */
export const Siffle: React.FC<P> = ({x, y, e, d = 0}) => { const f = useCurrentFrame(); return <G x={x} y={y} e={e}><T d="M-170-200H170V40H-170ZM0-200V-262M-20-282A20 20 0 1 0 20-282A20 20 0 1 0-20-282M-120 40V230H120V40M-120 90C-210 100-226 170-150 190M120 90C210 100 226 170 150 190" debut={d} duree={9} ep={12} /><T d="M-100-112A28 28 0 1 0-44-112A28 28 0 1 0-100-112M44-112A28 28 0 1 0 100-112A28 28 0 1 0 44-112M-16-26A16 16 0 1 0 16-26A16 16 0 1 0-16-26" debut={d + 6} duree={5} ep={11} />{f > d + 9 && [-72, 72].map((q) => <circle key={q} cx={q + 11} cy={-127} r={11} fill={TON.blanc} />)}{[0, 1, 2].map((i) => { const u = (f / 38 + i / 3) % 1; return f > d + 10 && <text key={i} x={60 + 210 * u} y={-60 - 230 * u + 14 * Math.sin(u * 12)} fontFamily={MONO} fontSize={96} fontWeight={700} fill={TON.jaune} opacity={Math.sin(u * Math.PI)}>♪</text>; })}</G>; };
export const Crayon: React.FC<P> = ({x, y, e, rot, d = 0}) => <G x={x} y={y} e={e} rot={rot}><path d="M0 0L36-60H-36ZM-36-60H36V-260H-36Z" fill={FOND} /><T d="M0 0L36-60V-260H-36V-60ZM-36-60H36M-36-220H36" debut={d} duree={6} c="vert" ep={12} /></G>;
