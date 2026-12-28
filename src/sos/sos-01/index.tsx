import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import mots from '../../../videos/sos-01/mots.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import coinsA1 from '../../../public/plans/sos-01/A01.json';
import coinsA2 from '../../../public/plans/sos-01/A02.json';
import coinsC from '../../../public/plans/sos-01/C00.json';
import coinsC1 from '../../../public/plans/sos-01/C01.json';
import coinsC2 from '../../../public/plans/sos-01/C02.json';
import coinsD from '../../../public/plans/sos-01/D00.json';
import coinsLarge from '../../../public/plans/large-repare.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot} from '../../ui/SousTitres';
import {Ligne, Tableau, TON, TraitCraie} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {AppelNadia, PageNadia} from './Ecrans';

/* sos#1 : La page blanche. Pour l'instant : les 5 premières secondes + 2 plans fixes de référence. */

export const DUREE_EXTRAIT = 160; // jusqu'à la fin de « … tout codé. »
export const PLAN_B = 41; // « … tout blanc » : le prof découvre l'écran
export const PLAN_C = 76; // « Elle t'appelle »
export const PLAN_D = 107; // « Et c'est l'IA qui a tout codé »
const CLES = ['blanc', "t'appelle", "l'IA", 'Nadia', 'rouge', 'Console', 'undefined', 'prix', 'quarante-deux', 'vide'];
const ACCROCHE = [{t: 'TON SITE', taille: 176}, {t: 'EST BLANC.', taille: 160, c: '#ffd84a'}, {t: 'TA CLIENTE APPELLE.', taille: 86}];

const nn = (i: number) => String(i).padStart(2, '0');
/** vibration du téléphone : par salves, posé entre deux */
const vib = (f: number) => (f % 34 < 21 ? [1, 2, 0, 2, 1, 0][Math.floor(f / 2) % 6] : 0);
const secoue = (f: number, f0: number, a: number) => (f < f0 ? 0 : a * Math.exp(-(f - f0) / 4) * Math.sin((f - f0) * 2.4));

const Bureau: React.FC = () => {
  const f = useCurrentFrame();
  const i = vib(f);
  const c = ([coinsA, coinsA1, coinsA2] as Coins[])[i];
  return (
    <Cadre zoom={interpolate(f, [0, 41], [1.0, 1.075], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.42]} dx={secoue(f, 0, 9)} dy={secoue(f, 1, 7)}>
      {[0, 1, 2].map((k) => <div key={k} style={{opacity: k === i ? 1 : 0}}><Image src={`sos-01/A${nn(k)}`} /></div>)}
      {/* image 0 : la page est déjà en train de s'écrouler */}
      <Surface coins={c.portable} l={1340} h={800}><PageNadia chute={0.13 + f / 30} /></Surface>
      <Surface coins={c.telephone} l={470} h={1000} rayon={58}><AppelNadia f={f} /></Surface>
    </Cadre>
  );
};

const Prof: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(14, Math.floor(f / 2.5));
  const z = interpolate(f, [0, 9, 13, 35], [1.04, 1.06, 1.15, 1.18], {easing: Easing.out(Easing.quad)});
  return (
    <Cadre zoom={z} vers={[0.46, 0.4]} dx={secoue(f, 10, 12)}>
      {Array.from({length: 15}, (_, k) => <div key={k} style={{opacity: k === i ? 1 : 0}}><Image src={`sos-01/B${nn(k)}`} /></div>)}
      <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(60% 42% at 88% 74%, rgba(235,242,255,${0.3 * Math.exp(-Math.max(0, f - 9) / 14) + 0.07}), transparent 100%)`}} />
    </Cadre>
  );
};

const Telephone: React.FC = () => {
  const f = useCurrentFrame();
  const i = [1, 2, 0, 2, 1, 0][Math.floor(f / 2) % 6];
  const c = ([coinsC, coinsC1, coinsC2] as Coins[])[i];
  return (
    <Cadre zoom={interpolate(f, [0, 31], [1.0, 1.09])} vers={[0.45, 0.45]} rot={interpolate(f, [0, 31], [-1.4, 0.6])}>
      {[0, 1, 2].map((k) => <div key={k} style={{opacity: k === i ? 1 : 0}}><Image src={`sos-01/C${nn(k)}`} /></div>)}
      <Surface coins={c.portable} l={1340} h={800}><div /></Surface>
      <Surface coins={c.telephone} l={470} h={1000} rayon={58}><AppelNadia f={f + 40} /></Surface>
    </Cadre>
  );
};

/** Le robot IA, dessiné à la craie : lunettes de soleil, très content de lui (repère : ardoise 1650 x 1150) */
const Robot: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const y = f > d + 20 ? -7 * Math.abs(Math.sin((f - d - 20) / 4.5)) : 0;
  const lun = prog(f, d + 17, 7);
  return (
    <g transform={`translate(1175 ${375 + y})`}>
      <TraitCraie d="M-165-120Q-165-150-135-150H135Q165-150 165-120V70Q165 100 135 100H-135Q-165 100-165 70Z" debut={d} duree={9} ep={12} />
      <TraitCraie d="M0-150V-205M-14-222A16 16 0 1 0 14-222A16 16 0 1 0-14-222" debut={d + 5} duree={5} ep={11} c="jaune" />
      <TraitCraie d="M-165-40H-198V20H-165M165-40H198V20H165" debut={d + 6} duree={5} ep={11} />
      <TraitCraie d="M-72 38Q0 88 78 26" debut={d + 10} duree={5} ep={12} />
      <TraitCraie d="M-120 100V215H120V100M-120 135L-205 200M120 135L215 70L235 20M235 20L205 5M235 20L258-2" debut={d + 8} duree={9} ep={12} />
      <g opacity={lun > 0 ? 1 : 0} transform={`translate(0 ${-150 * (1 - lun)}) rotate(${-14 * (1 - lun)})`}>
        <path d="M-122-72H122L112-20Q104 6 66 6Q28 6 18-28L0-44L-18-28Q-28 6-66 6Q-104 6-112-20Z" fill={TON.jaune} />
      </g>
      <TraitCraie d="M-34 145V190M4 190L26 145L48 190M12 175H40" debut={d + 13} duree={5} ep={11} c="jaune" />
    </g>
  );
};

const Classe: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(20, Math.floor(f / 2.5));
  const c = coinsD as Coins;
  return (
    <Cadre zoom={interpolate(f, [0, 53], [1.16, 1.27], {easing: Easing.out(Easing.quad)})} vers={[0.42, 0.42]} dx={interpolate(f, [0, 4], [70, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}>
      {Array.from({length: 21}, (_, k) => <div key={k} style={{opacity: k === i ? 1 : 0}}><Image src={`sos-01/D${nn(k)}`} /></div>)}
      <Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau lignes={[]} l={1650} h={1150}><Robot d={2} /></Tableau></Surface>
    </Cadre>
  );
};

/** flou de mouvement bref sur les coupes */
const Coupe: React.FC<{children: React.ReactNode; sens?: number}> = ({children, sens = 1}) => {
  const f = useCurrentFrame();
  const k = f < 4 ? 1 - f / 4 : 0;
  return <AbsoluteFill style={{transform: `translateX(${sens * 90 * k * k}px)`, filter: k > 0 ? `url(#filé${f})` : undefined}}>{k > 0 && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={`filé${f}`} x="-10%" width="120%"><feGaussianBlur stdDeviation={`${26 * k} 0`} /></filter></svg>}{children}</AbsoluteFill>;
};

const effets: Effet[] = [
  {f: 0, son: 'vibration', vol: 0.75, dur: 38}, {f: 0, son: 'buzzer-erreur', vol: 0.3, dur: 30},
  {f: PLAN_B - 3, son: 'whoosh', vol: 0.3, dur: 26}, {f: PLAN_B + 10, son: 'gag-boing', vol: 0.28, dur: 30},
  {f: PLAN_C, son: 'vibration', vol: 0.6, dur: 31}, {f: PLAN_D - 3, son: 'whoosh', vol: 0.26, dur: 26},
  {f: PLAN_D + 2, son: 'craie', vol: 0.42, dur: 26}, {f: PLAN_D + 24, son: 'pop', vol: 0.4, dur: 20},
];

export const Sos01Extrait: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      <Sequence durationInFrames={PLAN_B}><Bureau /></Sequence>
      <Sequence from={PLAN_B} durationInFrames={PLAN_C - PLAN_B}><Coupe><Prof /></Coupe></Sequence>
      <Sequence from={PLAN_C} durationInFrames={PLAN_D - PLAN_C}><Coupe sens={-1}><Telephone /></Coupe></Sequence>
      <Sequence from={PLAN_D}><Coupe><Classe /></Coupe></Sequence>
      <Poussiere n={22} couleur="255,214,190" />
      <Etalonnage ambiance="panne" pulse={f < PLAN_B || (f >= PLAN_C && f < PLAN_D) ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.25} />
      <Accroche lignes={ACCROCHE} fin={PLAN_B} />
      <SousTitresSOS mots={mots as Mot[]} cles={CLES} y={f < PLAN_B ? 1085 : 1345} />
      <Bande voix="videos/sos-01/voix.mp3" mots={mots as Mot[]} effets={effets} ambiance="ambiances/classe.mp3" musique="musiques/tech-leger.mp3" volAmbiance={0.12} volMusique={0.09} />
    </AbsoluteFill>
  );
};

/* ───── plans fixes de validation ───── */
const T = 63;
const ERREUR: Ligne[] = [
  {x: 64, y: 330, taille: 66, bouts: [{t: 'Uncaught TypeError:', c: 'rouge'}]},
  {x: 64, y: 442, taille: T, bouts: [{t: 'Cannot read properties'}]},
  {x: 64, y: 536, taille: T, bouts: [{t: 'of '}, {t: 'undefined', c: 'jaune'}]},
  {x: 64, y: 630, taille: T, bouts: [{t: '(reading '}, {t: "'prix'", c: 'jaune'}, {t: ')'}]},
  {x: 900, y: 762, taille: T, ancre: 'droite', bouts: [{t: 'script.js:'}, {t: '42', c: 'jaune'}]},
  {x: 64, y: 962, taille: 50, bouts: [{t: '1. QUOI     '}, {t: 'prix', c: 'vert'}]},
  {x: 64, y: 1062, taille: 50, bouts: [{t: '2. PROBLÈME '}, {t: 'undefined = vide', c: 'vert'}]},
  {x: 64, y: 1162, taille: 50, bouts: [{t: '3. OÙ       '}, {t: 'ligne 42', c: 'vert'}]},
];
export const Sos01Tableau: React.FC = () => (
  <AbsoluteFill>
    <Image src="tableau-panne" />
    <Tableau lignes={ERREUR} l={1080} h={1920}>
      <TraitCraie d="M66 846Q300 838 480 846T902 842" ep={5} />
      <TraitCraie d="M812 716C846 688 922 696 926 742C930 790 846 800 812 776C784 754 800 712 850 700" c="rouge" ep={7} />
    </Tableau>
    <Poussiere n={26} /><Etalonnage ambiance="panne" pulse={0.35} />
  </AbsoluteFill>
);
export const Sos01Classe: React.FC = () => (
  <AbsoluteFill>
    <Image src="large-repare" />
    <Surface coins={(coinsLarge as Coins).portable} l={1340} h={800}><PageNadia /></Surface>
    <Surface coins={(coinsLarge as Coins).ardoise} l={1650} h={1150} fusion="normal">
      <Tableau l={1650} h={1150} lignes={[
        {x: 70, y: 150, taille: 78, bouts: [{t: 'script.js : ligne '}, {t: '42', c: 'jaune'}]},
        {x: 760, y: 420, taille: 92, bouts: [{t: '1. QUOI'}]}, {x: 760, y: 570, taille: 92, bouts: [{t: '2. PROBLÈME'}]}, {x: 760, y: 720, taille: 92, bouts: [{t: '3. OÙ'}]},
      ]}><TraitCraie d="M72 196Q500 184 1210 194" c="jaune" ep={8} /><TraitCraie d="M1420 640L1462 700L1560 560" c="vert" ep={20} /></Tableau>
    </Surface>
    <Rayons force={0.2} /><Poussiere n={44} /><Etalonnage ambiance="repare" />
  </AbsoluteFill>
);
