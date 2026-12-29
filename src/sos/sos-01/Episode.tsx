import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-01/mots.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import coinsBureau from '../../../public/plans/bureau-repare.json';
import coinsLarge from '../../../public/plans/large-repare.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot} from '../../ui/SousTitres';
import {Bout, Ligne, Tableau, TraitCraie as T} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Pt, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {ACCROCHE, Bureau, Classe, CLES, Coupe, effets as effetsDebut, nn, PLAN_B, PLAN_C, PLAN_D, Prof, secoue, Telephone} from './index';
import {Boite, Boutique, CroissantCraie, File, Nadia, PortableParle, Porte} from './Dessins';
import {AppelNadia, PageNadia} from './Ecrans';
import {ClicDroit, ConsoleNav, Discussion, DixFichiers, Editeur, Suppression, UnSeul} from './Interfaces';

/* sos#1 : La page blanche. Épisode entier, calé sur la voix (secondes dans mots.json). */

const mots = (motsBruts as Mot[]).filter((m) => /[a-zà-ÿ0-9]/i.test(m.w)).map((m) => ({...m, w: m.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
export const DUREE_SOS_01 = 2466; // coupe nette après « … ensemble. »
const s = (t: number) => Math.round(t * 30);
const REPARE = s(70.72);

/* ───── briques ───── */
/** Ardoise plein cadre, craie posée à plat, caméra qui respire */
const Ardoise: React.FC<{lignes?: Ligne[]; chaud?: boolean; zoom?: [number, number]; vers?: Pt; duree: number; dx?: number; children?: React.ReactNode}> = ({lignes = [], chaud, zoom = [1, 1.05], vers = [0.45, 0.4], duree, dx = 0, children}) => {
  const f = useCurrentFrame();
  return (
    <Cadre zoom={interpolate(f, [0, duree], zoom)} vers={vers} dx={dx}>
      <Image src={chaud ? 'tableau-repare' : 'tableau-panne'} />
      <Tableau lignes={lignes} l={1080} h={1920}>{children}</Tableau>
    </Cadre>
  );
};
/** Série de poses calculées (12 par seconde), la dernière est tenue */
const Poses: React.FC<{serie: string; n: number; de?: number; zoom: [number, number]; vers: Pt; duree: number; lum?: number; punch?: number}> = ({serie, n, de = 0, zoom, vers, duree, lum = 1, punch}) => {
  const f = useCurrentFrame();
  const i = Math.min(n - 1, de + Math.floor(f / 2.5));
  const z = interpolate(f, [0, duree], zoom, {easing: Easing.out(Easing.quad)}) * (punch === undefined ? 1 : 1 + 0.1 * prog(f, punch, 5));
  return (
    <Cadre zoom={z} vers={vers}>
      {Array.from({length: n - de}, (_, k) => <div key={k} style={{opacity: k + de === i ? 1 : 0, filter: lum !== 1 ? `brightness(${lum})` : undefined}}><Image src={`sos-01/${serie}${nn(k + de)}`} /></div>)}
    </Cadre>
  );
};
const L = (x: number, y: number, taille: number, bouts: Bout[], debut: number, duree: number, ancre?: 'droite'): Ligne => ({x, y, taille, bouts, debut, duree, ancre});

/* ───── plans ───── */
const PlanNadia: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.02, 1.09]} lignes={[L(200, 330, 150, [{t: 'NADIA', c: 'jaune'}], 10, 9)]}><Nadia x={485} y={830} e={1.42} d={0} /></Ardoise>
);
const PlanBoutique: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[L(112, 450, 112, [{t: 'BOULANGERIE'}], 1, 12)]}><Boutique x={485} y={780} e={1.22} d={2} /></Ardoise>
);
const PlanHorloge: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return <Cadre zoom={interpolate(f, [0, d], [1.02, 1.16])} vers={[0.47, 0.45]} rot={interpolate(f, [0, d], [-1.5, 0.5])}><Image src="horloge-panne" /></Cadre>;
};
const PlanFile: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[L(222, 470, 92, [{t: 'COMMANDER', c: 'jaune'}], 0, 8)]}>
    <T d="M150 340H820Q850 340 850 370V500Q850 530 820 530H150Q120 530 120 500V370Q120 340 150 340Z" debut={0} duree={9} c="jaune" ep={9} />
    <T d="M130 300L850 570" debut={11} duree={6} c="rouge" ep={20} /><T d="M850 300L130 570" debut={16} duree={6} c="rouge" ep={20} />
    <File x={485} y={920} e={1.05} d={4} />
  </Ardoise>
);
const PlanBlanc: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <Cadre zoom={interpolate(f, [0, 5, d], [1.5, 1.72, 1.8], {easing: Easing.out(Easing.quad)})} vers={[0.46, 0.38]} dx={secoue(f, 2, 14)}>
      <Image src="sos-01/A00" /><Surface coins={(coinsA as Coins).telephone} l={470} h={1000} rayon={58}><AppelNadia f={f} /></Surface>
    </Cadre>
  );
};
const PlanParle: React.FC<{d: number}> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]}><PortableParle x={450} y={880} e={1.22} d={0} /></Ardoise>;
const PlanPorte: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ouvre = s(24.45 - 21.8);
  const rouge = prog(f, ouvre, 10);
  return (
    <>
      <Ardoise duree={d} zoom={f < s(23.36 - 21.8) ? [1, 1.05] : [1.1, 1.17]} vers={[0.45, 0.62]} lignes={[L(263, 360, 106, [{t: 'CONSOLE', c: 'rouge'}], 4, 14)]}><Porte x={485} y={850} e={1.06} d={3} ouvre={ouvre} /></Ardoise>
      <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(60% 40% at 48% 47%, rgba(255,70,50,${0.34 * rouge}), transparent 100%)`}} />
    </>
  );
};
const erreur = (d: number[], t = 63): Ligne[] => [
  L(64, 420, 66, [{t: 'Uncaught TypeError:', c: 'rouge'}], d[0], 6),
  L(64, 560, t, [{t: 'Cannot read properties'}], d[1], 24),
  L(64, 670, t, [{t: 'of '}, {t: 'undefined', c: 'jaune'}], d[2], 16),
  L(64, 780, t, [{t: '(reading '}, {t: "'prix'", c: 'jaune'}, {t: ')'}], d[3], 22),
  L(906, 930, t, [{t: 'script.js:'}, {t: '42', c: 'jaune'}], d[4], 12, 'droite'),
];
const PlanErreur: React.FC<{d: number}> = ({d}) => {
  const o = 34.05;
  return (
    <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={erreur([0, s(34.2 - o), s(35.4 - o), s(36.6 - o), 110])}>
      <T d="M212 700Q300 716 540 698" debut={s(36.1 - o)} duree={6} c="jaune" ep={9} /><T d="M412 812Q500 826 640 808" debut={s(37.5 - o)} duree={6} c="jaune" ep={9} />
    </Ardoise>
  );
};
const PlanPrix: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[L(130, 470, 118, [{t: 'JE CHERCHE'}], 24, 12), L(248, 860, 150, [{t: 'prix ?', c: 'jaune'}], s(41.3 - 39.6), 7)]}>
    <T d="M190 830L300 700H770Q800 700 800 730V930Q800 960 770 960H300ZM262 830A20 20 0 1 0 263 830" debut={34} duree={12} ep={10} />
    <T d="M190 830C120 800 90 720 150 650" debut={42} duree={6} ep={7} />
  </Ardoise>
);
const PlanVide: React.FC<{d: number}> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.12]} lignes={[L(155, 420, 122, [{t: 'undefined', c: 'rouge'}], 0, 8), L(275, 1270, 116, [{t: '= VIDE', c: 'jaune'}], 16, 7)]}><Boite x={485} y={860} e={1.2} d={1} vide={14} /></Ardoise>;
const PlanDroite: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = s(49.55 - 48.2);
  return (
    <Ardoise duree={d} zoom={f < c ? [1.0, 1.06] : [1.42, 1.5]} vers={f < c ? [0.45, 0.4] : [0.82, 0.48]} lignes={erreur([-99, -99, -99, -99, 1])}>
      <T d="M836 884C866 856 932 862 938 914C942 972 870 986 834 962C806 940 812 890 862 874" debut={c + 5} duree={10} c="rouge" ep={11} />
    </Ardoise>
  );
};
const PlanBoiteVide: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.05, 1.16]} lignes={[L(185, 400, 110, [{t: 'croissant', c: 'jaune'}], -99, 5)]}>
    <Boite x={485} y={900} e={1.35} d={-20} vide={26} />
    <T d="M170 372Q480 350 792 366" debut={8} duree={6} c="rouge" ep={16} />
  </Ardoise>
);
const PlanTombe: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const o = 14;
  return (
    <Cadre zoom={interpolate(f, [0, 12, 20, d], [1.42, 1.46, 1.56, 1.62])} vers={[0.46, 0.38]} dx={secoue(f, o, 16)} dy={secoue(f, o + 1, 12)}>
      <Image src="sos-01/A00" /><Surface coins={(coinsA as Coins).portable} l={1340} h={800}><PageNadia chute={Math.max(0, f - o) / 30} /></Surface>
      <Surface coins={(coinsA as Coins).telephone} l={470} h={1000} rayon={58}><AppelNadia f={f} /></Surface>
    </Cadre>
  );
};
const PlanCorrige: React.FC<{d: number}> = ({d}) => (
  <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[
    L(64, 390, 60, [{t: 'script.js : ligne '}, {t: '42', c: 'jaune'}], -99, 5),
    L(64, 600, 84, [{t: 'if (produit) {', c: 'vert'}], 3, 24),
    L(64, 740, 62, [{t: '  prix.textContent ='}], s(66.9 - 65.6), 14),
    L(64, 840, 62, [{t: '    produit.prix;'}], s(67.3 - 65.6), 12),
    L(64, 980, 84, [{t: '}', c: 'vert'}], s(67.7 - 65.6), 3),
  ]}>
    <T d="M64 426Q400 412 780 424" debut={-99} c="jaune" ep={7} /><T d="M262 640Q420 660 600 638" debut={24} duree={7} c="jaune" ep={9} />
    <CroissantCraie x={320} y={1180} e={0.9} d={30} c="blanc" /><T d="M480 1170L535 1225L660 1080" debut={s(67.8 - 65.6)} duree={6} c="vert" ep={24} />
  </Ardoise>
);
const PlanRepare: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsBureau as Coins;
  return (
    <Cadre zoom={interpolate(f, [0, 7, d], [1.6, 1.46, 1.38], {easing: Easing.out(Easing.quad)})} vers={[0.46, 0.4]}>
      <Image src="bureau-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia chute={0.34 * (1 - prog(f, 0, 9, Easing.out(Easing.cubic)))} /></Surface>
      <Surface coins={c.telephone} l={470} h={1000} rayon={58}><Merci /></Surface>
    </Cadre>
  );
};
const Merci: React.FC = () => (
  <svg width={470} height={1000} viewBox="0 0 470 1000"><rect width={470} height={1000} fill="#eaf6ec" /><rect width={470} height={170} fill="#2f9e58" /><text x={235} y={122} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={80} fill="#fff">Nadia</text>
    <rect x={28} y={240} width={410} height={250} rx={44} fill="#fff" /><text x={58} y={340} fontFamily="Fredoka" fontWeight={700} fontSize={78} fill="#26352b">Ça marche !</text><text x={58} y={440} fontFamily="Fredoka" fontWeight={700} fontSize={78} fill="#26352b">Merci !</text></svg>
);
const PlanClasse: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const c = coinsLarge as Coins;
  return (
    <Cadre zoom={interpolate(f, [0, d], [1.14, 1.04], {easing: Easing.out(Easing.quad)})} vers={[0.45, 0.5]}>
      <Image src="large-repare" /><Surface coins={c.portable} l={1340} h={800}><PageNadia /></Surface>
      <Surface coins={c.ardoise} l={1650} h={1150} fusion="normal"><Tableau l={1650} h={1150} lignes={[L(560, 390, 230, [{t: '3', c: 'jaune'}], 0, 2), L(770, 370, 122, [{t: 'QUESTIONS'}], 3, 14)]}><T d="M560 450Q1000 436 1430 446" debut={14} duree={8} c="jaune" ep={12} /></Tableau></Surface>
    </Cadre>
  );
};
const PlanQuestions: React.FC<{d: number}> = ({d}) => {
  const o = 72.95;
  const q = (n: string, t: string, y: number, deb: number, rep: string, dr: number): Ligne[] => [L(64, y, 104, [{t: n + ' ', c: 'jaune'}, {t}], s(deb - o), 9), L(190, y + 104, 72, [{t: rep, c: 'vert'}], s(dr - o), 9)];
  return (
    <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[
      L(64, 350, 52, [{t: 'Cannot read properties of', c: 'rouge'}], 0, 12), L(64, 424, 52, [{t: "undefined (reading 'prix')", c: 'rouge'}], 10, 12),
      ...q('1.', 'QUOI ?', 620, 74.5, 'prix', 74.85), ...q('2.', 'PROBLÈME ?', 860, 75.55, 'undefined = vide', 76.1), ...q('3.', 'OÙ ?', 1100, 76.74, 'ligne 42', 76.95),
    ]}><T d="M64 480Q460 466 850 478" debut={22} duree={8} ep={6} /></Ardoise>
  );
};

/* ───── découpage (secondes de début) ───── */
type Plan = {t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const PLANS: Plan[] = [
  {t: 0, el: () => <Bureau />, y: 1090, sec: true},
  {t: PLAN_B / 30, el: () => <Prof />},
  {t: PLAN_C / 30, el: () => <Telephone />, y: 1400, sens: -1},
  {t: PLAN_D / 30, el: () => <Classe />},
  {t: 5.46, el: (d) => <PlanNadia d={d} />},
  {t: 6.86, el: (d) => <PlanBoutique d={d} />, sens: -1},
  {t: 8.12, el: (d) => <PlanHorloge d={d} />},
  {t: 9.42, el: (d) => <PlanFile d={d} />},
  {t: 11.5, el: (d) => <Discussion duree={d} texte="Ça marche pas, répare." de={s(12.5 - 11.5)} a={s(13.85 - 11.5)} envoi={s(13.95 - 11.5)} taille={104} />},
  {t: 14.55, el: (d) => <DixFichiers duree={d} />, sens: -1},
  {t: 16.38, el: (d) => <PlanBlanc d={d} />, y: 1390},
  {t: 17.72, el: (d) => <Poses serie="S" n={22} zoom={[1.06, 1.16]} vers={[0.55, 0.3]} duree={d} />, sec: true},
  {t: 19.78, el: (d) => <PlanParle d={d} />},
  {t: 21.8, el: (d) => <PlanPorte d={d} />, sens: -1},
  {t: 25.7, el: (d) => <ClicDroit duree={d} clic={s(26.1 - 25.7)} choix={s(28.0 - 25.7)} valide={s(28.55 - 25.7)} />},
  {t: 28.72, el: (d) => <ConsoleNav duree={d} onglet={s(29.12 - 28.72)} erreur={s(31.2 - 28.72)} zoom={s(32.55 - 28.72)} />, sec: true},
  {t: 34.05, el: (d) => <PlanErreur d={d} />},
  {t: 38.38, el: (d) => <Poses serie="P" n={15} zoom={[1.2, 1.3]} vers={[0.42, 0.28]} duree={d} />, sec: true},
  {t: 39.6, el: (d) => <PlanPrix d={d} />},
  {t: 42.08, el: (d) => <PlanVide d={d} />, sec: true},
  {t: 43.84, el: (d) => <Poses serie="L" n={28} zoom={[1.0, 1.1]} vers={[0.5, 0.55]} duree={d} />, sens: -1},
  {t: 46.14, el: (d) => <Poses serie="O" n={26} zoom={[1.05, 1.1]} vers={[0.62, 0.3]} duree={d} />},
  {t: 48.2, el: (d) => <PlanDroite d={d} />},
  {t: 51.3, el: (d) => <Editeur duree={d} saut={s(51.95 - 51.3)} prix={s(53.8 - 51.3)} vignette={s(54.2 - 51.3)} />},
  {t: 55.24, el: (d) => <Suppression duree={d} clic={s(56.05 - 55.24)} />, sens: -1},
  {t: 57.5, el: (d) => <PlanBoiteVide d={d} />},
  {t: 59.02, el: (d) => <PlanTombe d={d} />, sec: true},
  {t: 60.95, el: (d) => <Discussion bon duree={d} texte="Ligne 42 : le produit peut être vide. Vérifie qu’il existe avant de lire son prix." cles={['Ligne 42']} de={s(61.5 - 60.95)} a={s(65.2 - 60.95)} envoi={s(65.3 - 60.95)} taille={84} />},
  {t: 65.6, el: (d) => <PlanCorrige d={d} />, sens: -1},
  {t: 68.38, el: (d) => <UnSeul duree={d} b={s(69.65 - 68.38)} />},
  {t: 70.68, el: (d) => <PlanRepare d={d} />, y: 1400, sec: true},
  {t: 71.9, el: (d) => <PlanClasse d={d} />, y: 1390},
  {t: 72.95, el: (d) => <PlanQuestions d={d} />},
  {t: 77.4, el: (d) => <Poses serie="F" de={4} n={36} zoom={[1.04, 1.12]} vers={[0.55, 0.3]} duree={d} punch={s(78.62 - 77.4)} />},
  {t: 80.1, el: (d) => <Poses serie="G" n={24} zoom={[1.02, 1.12]} vers={[0.45, 0.4]} duree={d} />, sens: -1},
];

/* ───── sons (effets autour de 40 %) ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  ...effetsDebut,
  e(5.46, 'craie', 0.4, 40), e(6.9, 'craie', 0.4, 34), e(8.05, 'whoosh', 0.24, 24), e(9.42, 'craie', 0.4, 26), e(9.85, 'buzzer-erreur', 0.2, 24),
  e(12.5, 'frappe-clavier', 0.4, 40), e(13.95, 'pop', 0.4, 20), e(14.5, 'whoosh', 0.24, 24), e(14.62, 'compteur', 0.22, 34), e(15.42, 'pop', 0.36, 20), e(16.4, 'buzzer-erreur', 0.26, 34),
  e(17.7, 'pop', 0.45, 20), e(19.8, 'craie', 0.38, 34), e(21.85, 'craie', 0.4, 34), e(24.42, 'sparkle', 0.3, 34), e(26.08, 'clic-bouton', 0.55, 18), e(28.52, 'clic-bouton', 0.55, 18), e(28.72, 'whoosh', 0.22, 24), e(29.12, 'pop', 0.34, 20), e(31.18, 'buzzer-erreur', 0.3, 36), e(32.5, 'whoosh', 0.2, 24),
  e(34.05, 'craie', 0.4, 118), e(38.38, 'coeur', 0.4, 38), e(40.4, 'craie', 0.38, 40), e(42.08, 'craie', 0.38, 30), e(42.6, 'gag-boing', 0.24, 28), e(44.2, 'whoosh', 0.2, 22), e(48.2, 'craie', 0.4, 18), e(49.72, 'craie', 0.42, 14),
  e(51.45, 'whoosh', 0.24, 24), e(51.95, 'clic-bouton', 0.45, 18), e(54.2, 'pop', 0.4, 20), e(56.05, 'clic-bouton', 0.55, 18), e(56.15, 'whoosh', 0.3, 24), e(57.75, 'craie', 0.4, 10), e(59.48, 'gag-boing', 0.3, 34), e(59.5, 'buzzer-erreur', 0.18, 30),
  e(61.5, 'frappe-clavier', 0.36, 110), e(65.3, 'pop', 0.4, 18), e(65.65, 'craie', 0.4, 72), e(68.48, 'pop', 0.42, 20), e(69.65, 'pop', 0.42, 20), e(70.68, 'ding-bonne-reponse', 0.42, 60), e(70.75, 'sparkle', 0.3, 45),
  e(72.0, 'craie', 0.36, 24), e(72.95, 'craie', 0.36, 26), e(74.5, 'craie', 0.4, 20), e(75.55, 'craie', 0.4, 28), e(76.74, 'craie', 0.4, 16), e(77.4, 'whoosh', 0.2, 22), e(80.05, 'whoosh', 0.2, 22),
];
const CLES_EP = [...CLES, 'boulangerie', 'sept', 'commander', 'répare', 'dix', 'Stop', 'Inspecter', 'peur', 'droite', 'supprimé', 'tombe', 'existe', 'Une', 'seul', 'Réparé', 'quoi', 'problème', 'où', 'commentaire'];

export const Sos01: React.FC = () => {
  const f = useCurrentFrame();
  const i = PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t)));
  const chaud = f >= REPARE;
  const alerte = f < PLAN_B || (f >= PLAN_C && f < PLAN_D) || (f >= s(31.2) && f < s(34)) || (f >= s(59.4) && f < s(60.9));
  const eclair = chaud ? Math.exp(-(f - REPARE) / 5) : 0;
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_01 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? 0 : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={PLAN_B} />
      <SousTitresSOS mots={mots} cles={CLES_EP} y={PLANS[Math.max(0, i)].y ?? 1360} />
      <Bande voix="videos/sos-01/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" musique="musiques/tech-leger.mp3" volAmbiance={0.12} volMusique={0.09} />
    </AbsoluteFill>
  );
};
