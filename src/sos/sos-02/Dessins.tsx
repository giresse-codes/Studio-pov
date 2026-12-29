import React from 'react';
import {useCurrentFrame} from 'remotion';
import {clamp} from '../../lib/anim';
import {MONO} from '../../lib/fonts';
import {TON, TraitCraie as T} from '../CraieTableau';
import {CroissantCraie} from '../sos-01/Dessins';

/* Dessins à la craie de sos#2, centrés sur (0,0), tracés à partir de l'image d. */
type P = {x: number; y: number; e?: number; d?: number; rot?: number; children?: React.ReactNode};
const G: React.FC<P> = ({x, y, e = 1, rot = 0, children}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>{children}</g>;
/** Petit texte à la craie dans un dessin */
export const Mot: React.FC<{x: number; y: number; t: string; taille: number; d?: number; c?: keyof typeof TON; ancre?: 'middle' | 'start'}> = ({x, y, t, taille, d = -99, c = 'blanc', ancre = 'middle'}) => {
  const f = useCurrentFrame();
  const n = Math.floor(clamp((f - d) / (t.length * 0.8)) * t.length);
  return n > 0 ? <text x={ancre === 'middle' ? x - t.length * taille * 0.3 : x} y={y} fontFamily={MONO} fontWeight={700} fontSize={taille} fill={TON[c]} stroke={TON[c]} strokeWidth={taille * 0.03} style={{whiteSpace: 'pre'}}>{t.slice(0, n)}</text> : null;
};
const Oeil: React.FC<{x: number; y: number; r?: number; rx?: number; ry?: number; d?: number}> = ({x, y, r = 26, rx = 0, ry = 0, d = 0}) => {
  const f = useCurrentFrame();
  return <><T d={`M${x - r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y + 0.1}`} debut={d} duree={5} ep={8} />{f > d + 5 && <circle cx={x + rx} cy={y + ry} r={r * 0.36} fill={TON.blanc} />}</>;
};

/** Portable avec un visage ; regarde : décalage des pupilles */
export const Portable: React.FC<P & {regard?: [number, number]; content?: boolean; vide?: boolean}> = ({x, y, e, d = 0, regard = [0, 0], content, vide, children}) => (
  <G x={x} y={y} e={e}>
    <T d="M-240-170H240V150H-240Z" debut={d} duree={8} ep={10} />
    <T d="M-240 150L-310 236H310L240 150M-70 208H70" debut={d + 4} duree={7} ep={10} />
    {!vide && <><Oeil x={-80} y={-50} rx={regard[0]} ry={regard[1]} d={d + 7} /><Oeil x={80} y={-50} rx={regard[0]} ry={regard[1]} d={d + 8} /><T d={content ? 'M-70 40Q0 112 70 40' : 'M-46 60H46'} debut={d + 10} duree={4} ep={10} /></>}
    {children}
  </G>
);
/** Flèche qui part de l'ordinateur et revient sur lui-même */
export const Boucle: React.FC<P> = ({x, y, e, d = 0}) => (
  <G x={x} y={y} e={e}>
    <T d="M250 40C420 20 430-330 60-330C-60-330-70-290-60-215" debut={d} duree={12} c="jaune" ep={13} />
    <T d="M-104-258L-58-206L-22-264" debut={d + 11} duree={4} c="jaune" ep={13} />
  </G>
);
export const Bulle: React.FC<P & {t: string[]; l: number; queue?: 'g' | 'd'; c?: keyof typeof TON; taille?: number}> = ({x, y, e, d = 0, t, l, queue = 'g', c = 'blanc', taille = 64}) => {
  const h = t.length * taille * 1.2 + 44, q = queue === 'g' ? -1 : 1;
  return (
    <G x={x} y={y} e={e}>
      <T d={`M${-l / 2 + 40} ${-h / 2}H${l / 2 - 40}Q${l / 2} ${-h / 2} ${l / 2} ${-h / 2 + 40}V${h / 2 - 40}Q${l / 2} ${h / 2} ${l / 2 - 40} ${h / 2}H${q > 0 ? l / 2 - 60 : -l / 2 + 120}L${q * (l / 2 - 50)} ${h / 2 + 54}L${q > 0 ? l / 2 - 120 : -l / 2 + 60} ${h / 2}H${-l / 2 + 40}Q${-l / 2} ${h / 2} ${-l / 2} ${h / 2 - 40}V${-h / 2 + 40}Q${-l / 2} ${-h / 2} ${-l / 2 + 40} ${-h / 2}Z`} debut={d} duree={8} ep={8} />
      {t.map((m, i) => <Mot key={i} x={0} y={-h / 2 + 22 + taille * (0.86 + i * 1.2)} t={m} taille={taille} d={d + 4 + i * 5} c={c} />)}
    </G>
  );
};
/** Téléphone (contour), 360 x 660 */
export const Tel: React.FC<P & {ep?: number}> = ({x, y, e, rot, d = 0, ep = 10, children}) => (
  <G x={x} y={y} e={e} rot={rot}><T d="M-140-330H140Q180-330 180-290V290Q180 330 140 330H-140Q-180 330-180 290V-290Q-180-330-140-330Z" debut={d} duree={9} ep={ep} /><T d="M-36-296H36" debut={d + 6} duree={3} ep={ep} />{children}</G>
);
/** Le téléphone de Nadia fouille ses propres tiroirs à la loupe */
export const TelCherche: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = useCurrentFrame() - d;
  const a = f / 7, lx = 78 * Math.sin(a), ly = 120 + 74 * Math.sin(a * 1.7);
  return (
    <Tel x={x} y={y} e={e} d={d} rot={1.6 * Math.sin(f / 5)}>
      <Oeil x={-66} y={-130} rx={lx * 0.13} ry={9} d={d + 6} r={34} /><Oeil x={66} y={-130} rx={lx * 0.13} ry={9} d={d + 7} r={34} />
      <T d="M-104-196L-40-182M104-196L40-182" debut={d + 9} duree={3} ep={10} /><T d="M-40-40Q0-66 40-40" debut={d + 9} duree={3} ep={10} />
      {f > 10 && <g transform={`translate(${lx} ${ly})`}><path d="M-62 0A62 62 0 1 0 62 0A62 62 0 1 0-62 0M44 44L104 110" fill="none" stroke={TON.jaune} strokeWidth={14} strokeLinecap="round" /></g>}
    </Tel>
  );
};
/** Téléphone dans le téléphone dans le téléphone… */
export const TelDedans: React.FC<P> = ({x, y, e = 1, d = 0}) => (
  <Tel x={x} y={y} e={e} d={d}><Tel x={0} y={20} e={0.66} d={d + 5} ep={13}><Tel x={0} y={20} e={0.62} d={d + 11} ep={20}><Mot x={0} y={96} t="?" taille={300} d={d + 18} c="rouge" /></Tel></Tel></Tel>
);
/** Bonhomme simple ; humeur -1 à 1 */
export const Bonhomme: React.FC<P & {h?: number; pull?: keyof typeof TON}> = ({x, y, e, d = 0, h = 1, pull = 'blanc'}) => (
  <G x={x} y={y} e={e}>
    <T d="M0-72A72 72 0 1 0 1-72" debut={d} duree={6} ep={9} /><T d="M-70-26C-60-104 60-104 70-26M-30-86L-20-50M20-90L14-54" debut={d + 3} duree={5} ep={9} />
    <T d="M-26-10V4M26-10V4" debut={d + 5} duree={3} ep={11} /><T d={`M-28 30Q0 ${30 + 26 * h} 28 30`} debut={d + 6} duree={3} ep={9} />
    <T d="M-40 74C-92 92-104 140-106 230M40 74C92 92 104 140 106 230M-106 230H106" debut={d + 5} duree={6} c={pull} ep={9} />
  </G>
);
/** Maison avec quelqu'un qui attend à la fenêtre ; bras : regarde l'heure */
export const Maison: React.FC<P & {nom: string}> = ({x, y, e, d = 0, nom}) => (
  <G x={x} y={y} e={e}>
    <T d="M-190 330V-60H190V330ZM-230-40L0-230L230-40" debut={d} duree={9} ep={10} />
    <T d="M-110-10H110V200H-110Z" debut={d + 5} duree={6} c="jaune" ep={9} />
    <G x={0} y={96} e={0.78}><T d="M0-72A72 72 0 1 0 1-72M-26-10H-10M10-10H26M-24 34H24" debut={d + 8} duree={6} ep={11} /><T d="M-40 74Q-92 86-104 130M40 74Q92 86 104 130" debut={d + 11} duree={4} ep={11} /></G>
    <Mot x={0} y={296} t={nom} taille={76} d={d + 8} c="jaune" />
  </G>
);
/** Horloge dont les aiguilles filent */
export const Horloge: React.FC<P> = ({x, y, e, d = 0}) => {
  const f = Math.max(0, useCurrentFrame() - d - 8);
  return <G x={x} y={y} e={e}><T d="M-90 0A90 90 0 1 0 90 0A90 90 0 1 0-90 0M0-90V-74M0 90V74M-90 0H-74M90 0H74" debut={d} duree={8} ep={9} />{f > 0 && <><path d="M0 0V-62" stroke={TON.blanc} strokeWidth={9} strokeLinecap="round" transform={`rotate(${f * 17})`} /><path d="M0 0V-40" stroke={TON.rouge} strokeWidth={11} strokeLinecap="round" transform={`rotate(${f * 1.42 + 40})`} /></>}</G>;
};
/** L'ordinateur qui ne s'éteint jamais : baie de serveurs, grands yeux ouverts, café */
export const Serveur: React.FC<P & {cafe?: boolean}> = ({x, y, e, d = 0, cafe}) => {
  const f = useCurrentFrame();
  const o = f > d + 22 && Math.floor(f / 5) % 2 === 0;
  return (
    <G x={x} y={y} e={e}>
      <T d="M-190-320H190V320H-190ZM-190-110H190M-190 40H190M-190 180H190" debut={d} duree={11} ep={11} />
      <Oeil x={-76} y={-222} r={52} d={d + 8} /><Oeil x={76} y={-222} r={52} d={d + 9} />
      <T d="M-34-140Q0-128 34-140" debut={d + 12} duree={3} ep={10} />
      {[-36, 110, 250].map((q, i) => <React.Fragment key={q}><T d={`M-20 ${q}H140`} debut={d + 12 + i * 2} duree={4} ep={9} />{f > d + 14 + i * 2 && <><circle cx={-140} cy={q} r={15} fill={(i % 2 === 0) === o ? TON.vert : '#4a7a5a'} /><circle cx={-92} cy={q} r={15} fill={(i % 2 === 1) === o ? TON.vert : '#4a7a5a'} /></>}</React.Fragment>)}
      <T d="M-150 320V356M150 320V356" debut={d + 11} duree={3} ep={13} />
      {cafe && <><T d="M236 130H344V220Q344 256 308 256H272Q236 256 236 220ZM344 150Q392 150 388 188Q384 222 342 216" debut={d + 16} duree={7} c="jaune" ep={9} /><T d="M264 96Q248 70 268 46M312 96Q296 70 316 46" debut={d + 22} duree={5} ep={7} /></>}
    </G>
  );
};
/** Des téléphones partout, un croissant dans chacun */
export const ToutLeMonde: React.FC<P & {cadence?: number}> = ({x, y, e, d = 0, cadence = 4}) => (
  <G x={x} y={y} e={e}>{[[-280, -200], [0, -200], [280, -200], [-280, 200], [0, 200], [280, 200]].map(([a, b], i) => <Tel key={i} x={a} y={b} e={0.54} d={d + i * cadence} ep={16} rot={[-5, 3, 6, 4, -3, -6][i]}><CroissantCraie x={0} y={0} e={1.25} d={d + 6 + i * cadence} /></Tel>)}</G>
);
/** Navigateur avec son tiroir « cache » : une vieille page dedans */
export const Tiroir: React.FC<P & {ouvre: number}> = ({x, y, e, d = 0, ouvre}) => {
  const f = useCurrentFrame();
  const p = clamp((f - ouvre) / 9), k = 1 - (1 - p) ** 3;
  return (
    <G x={x} y={y} e={e}>
      <T d="M-330-300H330V60H-330ZM-330-220H330M-296-260H-276M-250-260H-230" debut={d} duree={10} ep={10} />
      <Mot x={0} y={-80} t="navigateur" taille={76} d={d + 5} />
      <T d="M-330 60V330H330V60" debut={d + 6} duree={7} ep={10} />
      <g transform={`translate(0 ${k * 70})`}>
        {p > 0 && <g transform={`translate(0 ${120 - 104 * k}) rotate(${-4 * k})`}><path d="M-200-40H200V200H-200Z" fill="#7b3a2c" opacity={0.55} /><T d="M-200-40H200V200H-200Z" debut={ouvre} duree={5} c="rouge" ep={9} /><Mot x={0} y={62} t="ANCIENNE" taille={70} d={ouvre + 3} c="rouge" /><Mot x={0} y={142} t="VERSION" taille={70} d={ouvre + 7} c="rouge" /></g>}
        <path d="M-290 170H290V310H-290Z" fill="#20463c" /><T d="M-290 170H290V310H-290Z" debut={d + 9} duree={8} c="jaune" ep={10} /><Mot x={0} y={266} t="CACHE" taille={96} d={d + 12} c="jaune" />
      </g>
    </G>
  );
};
