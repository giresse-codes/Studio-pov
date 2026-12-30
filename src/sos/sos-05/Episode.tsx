import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import motsBruts from '../../../videos/sos-05/mots.json';
import coinsA from '../../../public/plans/sos-01/A00.json';
import {prog} from '../../lib/anim';
import {Bande, Effet} from '../../lib/son';
import type {Mot as MotVoix} from '../../ui/SousTitres';
import {TraitCraie as T} from '../CraieTableau';
import {Cadre, Coins, Etalonnage, Image, Poussiere, Rayons, Surface} from '../Plan';
import {Accroche, SousTitresSOS} from '../Textes';
import {Coupe} from '../sos-01/index';
import {CroissantCraie} from '../sos-01/Dessins';
import {Discussion} from '../sos-01/Interfaces';
import {Bonhomme, Mot, Tel} from '../sos-02/Dessins';
import {Ardoise, D, L, LC, Suite, TelVrai} from '../sos-02/Episode';
import {G} from '../sos-03/Dessins';
import {Base, Cahier, Fleche, Grille, Jure, ListeEffacee, Main, Poisson, Robinet, TableBase, Tick} from './Dessins';
import {ChatOu, Commandes, CommandesLarge, VueTable} from './Ecrans';
import poses from './poses.json';

/* sos#5 : Tout a disparu. Calé sur la voix (secondes dans mots.json). */
export const DUREE_SOS_05 = 2311;
const s = (t: number) => Math.round(t * 30);
const mots = (motsBruts as MotVoix[]).filter((x) => /[a-zà-ÿ0-9]/i.test(x.w)).map((x) => ({...x, w: x.w.replace(/^«\s*/, '').replace(/\s*»\.?$/, '')}));
const CHAUD: [number, number][] = [[21.12, 59.2], [63.3, 99]];
const ECLAIRS = [24.06];
const estChaud = (f: number) => CHAUD.some(([a, b]) => f >= s(a) && f < s(b));
const P = (k: keyof typeof poses) => (poses[k] as string[]).map((x) => `sos-01/${x}`);

/* ───── 1. l'accroche ───── */
const PlanEponge: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.02, 1.08]} vers={[0.45, 0.5]}><ListeEffacee de={5} passe={9} /></Ardoise>;
const PlanVide: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), c = coinsA as Coins;
  return <Cadre zoom={interpolate(f, [0, d], [1.42, 1.54], {easing: Easing.out(Easing.quad)})} vers={[0.47, 0.38]}><Image src="sos-01/A00" /><Surface coins={c.portable} l={1340} h={800}><CommandesLarge vide /></Surface><Surface coins={c.telephone} l={470} h={1000} rayon={58}><div style={{width: 470, height: 1000, background: '#12151f'}} /></Surface></Cadre>;
};
const PlanChat: React.FC<D> = ({d}) => { const f = useCurrentFrame(); return <TelVrai d={d} zoom={[1.36, 1.48]} dy={130} vib={(k) => k < 12 || (k > s(7.1 - 5.88) && k < s(7.1 - 5.88) + 9)}><ChatOu f={f} d={s(7.1 - 5.88)} /></TelVrai>; };
const PlanJamais: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.04, 1.12]} vers={[0.45, 0.45]} lignes={[LC('JAMAIS', 560, 220, 0, 5, 'rouge'), LC('ENREGISTRÉES', 740, 112, s(9.54 - 9.04), 8)]}><Cahier x={486} y={1050} e={0.72} rot={-5} d={-10} /><T d="M270 860L706 1246" debut={5} duree={4} c="rouge" ep={28} /><T d="M706 860L270 1246" debut={9} duree={4} c="rouge" ep={28} /></Ardoise>;

/* ───── 2. la variable ───── */
const PlanVariable: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), p = prog(f, s(11.36 - 10.55), 9, Easing.in(Easing.quad));
  return <Ardoise duree={d} zoom={[1.0, 1.07]} lignes={[LC('VARIABLE', 380, 150, s(11.9 - 10.55), 8, 'jaune')]}><path d="M206 990H766V1240H206Z" fill="#17352d" /><T d="M206 860V1240H766V860M206 860L120 770M766 860L852 770" debut={-6} duree={9} ep={13} /><Mot x={486} y={620 + 480 * p} t="30 commandes" taille={74} d={-4} /></Ardoise>;
};
const PlanMain: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} vers={[0.45, 0.5]} lignes={[LC('SUR TA MAIN', 340, 118, s(13.76 - 12.72), 8, 'jaune')]}><Main x={510} y={850} e={1.12} d={-9} dt={s(13.5 - 12.72)} /></Ardoise>;
const PlanPratique: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.04, 1.1]} vers={[0.5, 0.4]}>
  <Main x={270} y={880} e={0.72} d={-40} /><Mot x={500} y={680} t="rapide" taille={104} d={2} ancre="start" /><Tick x={690} y={790} e={1.1} d={8} /><Mot x={490} y={1000} t="pratique" taille={90} d={s(15.6 - 14.67)} ancre="start" /><Tick x={690} y={1110} e={1.1} d={s(15.9 - 14.67)} />
</Ardoise>;
const PlanLavage: React.FC<D> = ({d}) => { const f = useCurrentFrame(); return <Ardoise duree={d} zoom={[1.0, 1.08]} vers={[0.45, 0.55]}><Main x={490} y={960} e={0.84} d={-40} encre={1 - prog(f, s(17.1 - 16.5), 22)} /><Robinet x={490} y={420} e={0.95} d={-20} ouvre={6} h={600} /></Ardoise>; };
const PlanEgal: React.FC<D> = ({d}) => {
  const f = useCurrentFrame(), k = s(19.62 - 18.42);
  return <Ardoise duree={d} zoom={[1.0, 1.06]} lignes={[LC('RECHARGER', 360, 130, 0, 8, 'jaune'), LC('=', 838, 150, k - 4, 2), LC('SE LAVER LES MAINS', 1298, 78, k, 12)]}><Fleche x={486} y={570} e={0.95} d={-3} tour={f < 8 ? 0 : 360 * prog(f, 8, 22, Easing.inOut(Easing.cubic))} />{f >= k && <><Main x={486} y={1072} e={0.28} d={k} encre={0} /><Robinet x={486} y={920} e={0.36} d={k} ouvre={k + 6} h={330} /></>}</Ardoise>;
};

/* ───── 3. la base ───── */
const PlanCahier: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.08]}><Cahier x={486} y={790} e={1.35} rot={-3} d={-5} /></Ardoise>;
const PlanBase: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.07]} lignes={[LC('BASE', 380, 200, s(24.85 - 24.06), 5, 'vert'), LC('DE DONNÉES', 510, 116, s(25.1 - 24.06), 8, 'vert')]}><Base x={486} y={920} e={1.15} d={-3} /></Ardoise>;
/** Le tableau du script : VARIABLE contre BASE */
const PlanMemoire: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[L(66, 400, 116, [{t: 'VARIABLE', c: 'rouge'}], 0, 6), L(66, 500, 72, [{t: 'mémoire courte,'}], 8, 9), L(66, 590, 72, [{t: 'effacée au'}], 16, 7), L(66, 680, 72, [{t: 'rechargement'}], 23, 8), L(66, 960, 150, [{t: 'BASE', c: 'vert'}], 32, 5), L(66, 1080, 84, [{t: 'mémoire longue'}], 38, 10)]}><T d="M66 780H906" debut={28} duree={6} ep={8} /></Ardoise>;
const PlanTableaux: React.FC<D> = ({d}) => { const f = useCurrentFrame(), k = s(28.96 - 28.3); return <Ardoise chaud duree={d} zoom={[1.0, 1.08]} lignes={[LC('DES TABLEAUX', 370, 118, k + 4, 9, 'jaune')]}>{[[-300, 0, -8], [0, -250, 3], [300, 0, 8]].map(([a, b, r], i) => { const p = prog(f, k + i * 4, 9, Easing.out(Easing.back(1.4))); return p > 0 && <Grille key={i} x={486 + a * p} y={900 + (b + (i === 1 ? 0 : -190)) * p} e={0.4 + 0.52 * p} rot={r} d={-99} />; })}<Base x={486} y={1020} e={0.92} d={-8} /></Ardoise>; };
/** La table du script, dans plusieurs états */
const PlanTable: React.FC<{d: number; k: 'nom' | 'ligne' | 'col' | 'id' | 'deux'}> = ({d, k}) => (
  <Ardoise chaud duree={d} zoom={k === 'nom' ? [1.0, 1.03] : [1.02, 1.06]} vers={[k === 'id' ? 0.2 : 0.45, 0.4]} lignes={[L(62, 420, 118, [{t: 'commandes', c: 'jaune'}], k === 'nom' ? s(30.64 - 30.12) : -99, 7), ...(k === 'id' ? [L(62, 1130, 88, [{t: 'id', c: 'jaune' as const}, {t: ' = numéro'}], s(39.4 - 37.62), 8), L(62, 1240, 88, [{t: '     unique'}], s(39.75 - 37.62), 6)] : []), ...(k === 'ligne' ? [LC('1 ligne = 1 commande', 1160, 72, s(32.76 - 31.92), 10)] : []), ...(k === 'col' ? [LC('1 colonne = 1 info', 1160, 78, s(34.46 - 33.6), 10)] : []), ...(k === 'deux' ? [LC('LA SEULE', 1190, 150, s(43.5 - 42.2), 6, 'vert')] : [])]}>
    <TableBase entete={k === 'nom' ? 2 : -99} lignes={k === 'ligne' ? [0, s(32.76 - 31.92)] : k === 'nom' ? [9999, 9999] : [-99, -99]} cibles={k === 'ligne' ? [{l: 1, d: s(32.2 - 31.92)}, {l: 2, d: s(33.0 - 31.92)}] : k === 'col' ? [{c: 1, d: s(35.6 - 33.6)}, {c: 2, d: s(36.26 - 33.6)}, {c: 3, d: s(36.76 - 33.6)}] : k === 'id' ? [{c: 0, d: 4}] : k === 'deux' ? [{l: 2, d: s(42.6 - 42.2)}] : []} />
  </Ardoise>
);
const PlanPaul: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.07]} lignes={[LC('PAUL ?', 370, 150, 2, 6, 'jaune')]}>{[0, 1, 2, 3, 4, 5].map((i) => <React.Fragment key={i}><Bonhomme x={186 + (i % 3) * 300} y={590 + Math.floor(i / 3) * 385} e={0.8} d={-4 + i * 4} h={[1, 0.6, 1, 0.3, 1, 0.8][i]} pull={(['jaune', 'blanc', 'vert', 'blanc', 'rouge', 'jaune'] as const)[i]} /><Mot x={186 + (i % 3) * 300} y={850 + Math.floor(i / 3) * 385} t="Paul" taille={66} d={4 + i * 4} /></React.Fragment>)}</Ardoise>;

/* ───── 4. mille personnes ───── */
const POS = [[150, 560], [486, 530], [822, 560], [150, 1100], [822, 1100]];
const PlanMille: React.FC<{d: number; tient?: boolean}> = ({d, tient}) => {
  const f = useCurrentFrame();
  return <Ardoise chaud duree={d} zoom={[1.0, 1.06]} lignes={tient ? [LC('ÇA TIENT', 370, 150, s(50.95 - 49.98), 7, 'vert')] : [LC('1000 PERSONNES', 330, 104, s(48.8 - 48.02), 9, 'jaune')]}>
    {tient ? <Base x={486} y={860} e={1.2} d={-30} visage muscles c="vert" /> : <>{POS.map(([x, y], i) => <React.Fragment key={i}><T d={`M${x + (486 - x) * 0.28} ${y + (880 - y) * 0.42}L${x + (486 - x) * 0.55} ${y + (880 - y) * 0.68}`} debut={4 + i * 4} duree={4} c="jaune" ep={9} /><circle cx={x + (486 - x) * (0.25 + 0.4 * ((f / 14 + i / 5) % 1))} cy={y + (880 - y) * (0.3 + 0.45 * ((f / 14 + i / 5) % 1))} r={13} fill="#ffd84a" opacity={f > 8 + i * 4 ? 1 : 0} /><Tel x={x} y={y} e={0.46} ep={18} d={-4 + i * 4}><T d="M-90-130H90M-90-30H60M-90 70H90" debut={2 + i * 4} duree={6} ep={18} /></Tel></React.Fragment>)}<Base x={486} y={960} e={0.68} d={-20} /></>}
  </Ardoise>;
};

/* ───── 5. le test ───── */
const PlanTest: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.06]} lignes={[LC('LE TEST', 390, 180, 1, 6, 'jaune'), L(90, 640, 88, [{t: '1.', c: 'jaune'}, {t: ' ajoute'}], 14, 7), L(90, 820, 88, [{t: '2.', c: 'jaune'}, {t: ' recharge'}], 24, 8), L(90, 1000, 88, [{t: '3.', c: 'jaune'}, {t: ' autre'}], 34, 6), L(90, 1100, 88, [{t: '   téléphone'}], 40, 8)]} />;
const PlanDeuxTels: React.FC<{d: number; seul?: boolean}> = ({d, seul}) => {
  const f = useCurrentFrame(), a = seul ? -99 : s(57.86 - 56.88), p = seul ? 1 : prog(f, a, 9, Easing.out(Easing.cubic));
  return <Ardoise chaud={!seul} duree={d} zoom={[1.0, 1.06]} lignes={seul ? [L(84, 400, 76, [{t: 'le tien'}], s(61.3 - 60.2), 6), L(558, 400, 76, [{t: 'l’autre'}], 6, 6)] : [LC('AUTRE TÉLÉPHONE', 360, 96, a, 11, 'jaune')]}>
    <Tel x={264} y={820} e={1.08} d={-20}><CroissantCraie x={0} y={-60} e={1.25} d={-20} /><Mot x={0} y={170} t="1" taille={150} c="vert" /></Tel>
    {p > 0 && <Tel x={716 + 400 * (1 - p)} y={820} e={1.08} d={-99} rot={12 * (1 - p)}>{seul ? <Mot x={0} y={90} t="0" taille={330} d={4} c="rouge" /> : <Mot x={0} y={80} t="?" taille={300} d={a + 6} c="jaune" />}</Tel>}
  </Ardoise>;
};
const PlanPoisson: React.FC<D> = ({d}) => <Ardoise duree={d} zoom={[1.0, 1.08]} lignes={[LC('PAS DE BASE', 390, 128, s(62.18 - 61.95), 8, 'rouge')]}><Poisson x={486} y={890} e={1.4} d={-8} /></Ardoise>;
const PlanJure: React.FC<D> = ({d}) => <Ardoise chaud duree={d} zoom={[1.0, 1.08]} lignes={[LC('« C’est enregistré ! »', 380, 66, 0, 9, 'vert'), LC('NE LA CROIS PAS', 1270, 98, s(71.24 - 69.86), 9, 'rouge')]}><Jure x={270} y={850} e={1.0} d={-6} /><Grille x={700} y={830} e={1.25} d={2} vide /><Mot x={700} y={880} t="?" taille={210} d={s(70.6 - 69.86)} c="rouge" /><T d="M452 830H520M496 806L522 830L496 854" debut={8} duree={4} ep={12} /></Ardoise>;
const PlanFin: React.FC<D> = ({d}) => {
  const k = s(73.6 - 72.34);
  return <Ardoise chaud duree={d} zoom={[1.0, 1.05]} lignes={[L(90, 420, 92, [{t: 'LA PAGE', c: 'jaune'}], 0, 6), L(90, 520, 84, [{t: 'montre'}], 7, 5), L(546, 420, 92, [{t: 'LA BASE', c: 'vert'}], k, 6), L(530, 1200, 62, [{t: 'se souvient'}], k + 14, 9)]}>
    <G x={266} y={860} e={1}><T d="M-190-230H190V250H-190ZM-190-160H190M-164-196H-150M-120-196H-106" debut={-3} duree={8} ep={11} />{[-90, 20, 130].map((y, i) => <T key={y} d={`M-150 ${y}H150V${y + 70}H-150Z`} debut={6 + i * 3} duree={5} c="jaune" ep={9} />)}</G><T d="M496 380V1240" debut={k - 5} duree={5} ep={8} /><Base x={716} y={810} e={0.86} d={k} visage />
  </Ardoise>;
};

/* ───── découpage (secondes de début) ───── */
type Plan = {clair?: boolean; t: number; el: (d: number) => React.ReactNode; y?: number; sec?: boolean; sens?: number};
const TEST: [string, string, string][] = [['Toi', 'un test', '1,00 €']];
const PLANS: Plan[] = [
  {t: 0, el: (d) => <PlanEponge d={d} />, sec: true},
  {t: 1.3, el: (d) => <Commandes duree={d} n={30} z={[1.0, 1.06]} />, clair: true},
  {t: 2.24, el: (d) => <Commandes duree={d} n={30} pres clic={s(2.8 - 2.24)} z={[1.0, 1.03]} />, clair: true, sec: true},
  {t: 3.74, el: (d) => <Commandes duree={d} n={30} vide={0} z={[1.04, 1.1]} />, clair: true, sec: true},
  {t: 4.66, el: (d) => <PlanVide d={d} />, y: 1390},
  {t: 5.88, el: (d) => <PlanChat d={d} />, clair: true, y: 1440, sec: true},
  {t: 7.72, el: (d) => <Suite noms={P('S7.72')} zoom={[1.05, 1.12]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 9.04, el: (d) => <PlanJamais d={d} />, sec: true},
  {t: 10.55, el: (d) => <PlanVariable d={d} />},
  {t: 12.72, el: (d) => <PlanMain d={d} />, sens: -1},
  {t: 14.67, el: (d) => <PlanPratique d={d} />},
  {t: 16.5, el: (d) => <PlanLavage d={d} />, sec: true},
  {t: 18.42, el: (d) => <PlanEgal d={d} />, sens: -1},
  {t: 21.12, el: (d) => <Suite noms={P('F21.12')} zoom={[1.06, 1.14]} vers={[0.55, 0.3]} duree={d} />},
  {t: 22.5, el: (d) => <PlanCahier d={d} />, sens: -1},
  {t: 24.06, el: (d) => <PlanBase d={d} />, sec: true},
  {t: 26.12, el: (d) => <PlanMemoire d={d} />},
  {t: 28.3, el: (d) => <PlanTableaux d={d} />, sens: -1},
  {t: 30.12, el: (d) => <PlanTable d={d} k="nom" />},
  {t: 31.92, el: (d) => <PlanTable d={d} k="ligne" />, sec: true},
  {t: 33.6, el: (d) => <PlanTable d={d} k="col" />, sec: true},
  {t: 37.62, el: (d) => <PlanTable d={d} k="id" />, sec: true},
  {t: 40.58, el: (d) => <PlanPaul d={d} />},
  {t: 42.2, el: (d) => <PlanTable d={d} k="deux" />, sens: -1},
  {t: 44.72, el: (d) => <Suite noms={P('L44.72')} zoom={[1.06, 1.16]} vers={[0.5, 0.4]} duree={d} />},
  {t: 47.2, el: (d) => <Suite noms={P('F47.2')} zoom={[1.1, 1.14]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 48.02, el: (d) => <PlanMille d={d} />},
  {t: 49.98, el: (d) => <PlanMille d={d} tient />, sec: true},
  {t: 52.34, el: (d) => <PlanTest d={d} />, sens: -1},
  {t: 54.5, el: (d) => <Commandes duree={d} n={1} titre="Ton appli" url="ton-appli" lignes={TEST} pop={8} />, clair: true},
  {t: 55.84, el: (d) => <Commandes duree={d} n={1} titre="Ton appli" url="ton-appli" lignes={TEST} pres clic={12} z={[1.0, 1.03]} />, clair: true, sec: true},
  {t: 56.88, el: (d) => <PlanDeuxTels d={d} />},
  {t: 59.2, el: (d) => <Commandes duree={d} n={1} titre="Ton appli" url="ton-appli" lignes={TEST} vide={9} z={[1.02, 1.08]} />, clair: true, sec: true},
  {t: 60.2, el: (d) => <PlanDeuxTels d={d} seul />, sens: -1},
  {t: 61.95, el: (d) => <PlanPoisson d={d} />},
  {t: 63.3, el: (d) => <Suite noms={P('F63.3')} zoom={[1.06, 1.14]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
  {t: 64.86, el: (d) => <Discussion duree={d} bon texte="Enregistre les commandes dans une table, côté serveur." de={2} a={s(66.9 - 64.86)} envoi={s(67.35 - 64.86)} taille={92} cles={['table,', 'serveur.']} />},
  {t: 67.94, el: (d) => <VueTable duree={d} />, clair: true},
  {t: 69.86, el: (d) => <PlanJure d={d} />, sens: -1},
  {t: 72.34, el: (d) => <PlanFin d={d} />},
  {t: 75.55, el: (d) => <Suite noms={P('F75.55')} zoom={[1.06, 1.16]} vers={[0.55, 0.3]} duree={d} />, sens: -1},
];

/* ───── sons ───── */
const e = (t: number, son: string, vol: number, dur: number): Effet => ({f: s(t), son, vol, dur});
const effets: Effet[] = [
  e(0, 'whoosh', 0.3, 18), e(0.46, 'whoosh', 0.26, 18), e(0.78, 'whoosh', 0.26, 18), e(1.3, 'pop', 0.26, 12), e(2.8, 'clic-bouton', 0.55, 14), e(3.74, 'buzzer-erreur', 0.36, 30), e(4.62, 'whoosh', 0.2, 20), e(5.9, 'pop', 0.4, 12), e(7.1, 'pop', 0.4, 12), e(7.68, 'whoosh', 0.2, 20), e(9.04, 'craie', 0.42, 24),
  e(10.6, 'craie', 0.32, 14), e(11.62, 'pop', 0.36, 12), e(11.9, 'craie', 0.38, 14), e(12.72, 'craie', 0.38, 30), e(14.7, 'craie', 0.36, 12), e(14.95, 'pop', 0.34, 10), e(15.6, 'craie', 0.36, 12), e(15.9, 'pop', 0.34, 10), e(18.42, 'craie', 0.38, 16), e(18.7, 'whoosh', 0.22, 22), e(19.62, 'craie', 0.38, 20),
  e(21.08, 'whoosh', 0.2, 20), e(22.5, 'craie', 0.4, 26), e(24.06, 'ding-bonne-reponse', 0.36, 44), e(24.85, 'craie', 0.38, 24), e(26.15, 'craie', 0.36, 30), e(27.2, 'craie', 0.36, 22), e(28.96, 'pop', 0.34, 10), e(29.1, 'pop', 0.34, 10), e(29.24, 'pop', 0.34, 10),
  e(30.15, 'craie', 0.38, 36), e(31.95, 'craie', 0.36, 16), e(32.76, 'craie', 0.36, 16), e(34.46, 'craie', 0.34, 14), e(35.6, 'pop', 0.34, 10), e(36.26, 'pop', 0.34, 10), e(36.76, 'pop', 0.34, 10), e(37.75, 'pop', 0.36, 10), e(39.4, 'craie', 0.38, 18), ...[0, 1, 2, 3, 4, 5].map((i) => e(40.6 + i * 0.133, 'pop', 0.24, 8)), e(42.6, 'craie', 0.38, 12), e(43.5, 'ding-bonne-reponse', 0.3, 34),
  e(44.68, 'whoosh', 0.2, 20), e(47.16, 'whoosh', 0.18, 18), ...[0, 1, 2, 3, 4].map((i) => e(48.05 + i * 0.133, 'pop', 0.24, 8)), e(48.8, 'craie', 0.34, 14), e(50.0, 'gag-boing', 0.24, 30), e(50.95, 'craie', 0.38, 12), e(52.36, 'craie', 0.42, 44), e(54.76, 'pop', 0.42, 14), e(56.24, 'clic-bouton', 0.5, 14), e(57.8, 'whoosh', 0.22, 20),
  e(59.5, 'buzzer-erreur', 0.32, 24), e(60.34, 'craie', 0.34, 12), e(61.3, 'craie', 0.34, 10), e(61.95, 'craie', 0.38, 20), e(63.26, 'whoosh', 0.2, 20), e(64.92, 'frappe-clavier', 0.4, 60), e(67.35, 'pop', 0.36, 10), e(67.94, 'sparkle', 0.32, 40), e(69.86, 'craie', 0.36, 24), e(70.6, 'gag-boing', 0.24, 30), e(71.24, 'craie', 0.38, 12), e(72.38, 'craie', 0.38, 20), e(73.6, 'craie', 0.38, 26), e(75.5, 'whoosh', 0.2, 20),
];
/** Banque privée (outils/banque-sos.sh) : t, son, volume, durée */
const VRAIS: [number, string, number, number][] = [[0.1, 'eponge', 0.45, 34], [4.66, 'vent', 0.35, 36], [16.62, 'eau', 0.42, 54], [19.8, 'eau', 0.3, 38], [22.5, 'papier', 0.4, 26], [59.5, 'eponge', 0.4, 20], [62.0, 'eau', 0.12, 38]];
const CLES = ['Trente', 'Zéro', 'disparu', 'jamais', 'enregistrées', 'variable', 'main', 'lavage', 'Recharger', 'mains', 'cahier', 'données', 'simple', 'tableaux', 'table', 'ligne', 'colonne', 'client', 'produit', 'prix', "l'id", 'unique', 'Paul', 'deux', "qu'une", 'Excel', 'mille', 'casser', 'test', 'Ajoute', 'Recharge', 'autre', 'disparaît', 'tien', 'base', 'serveur', 'montrer', 'crois', 'montre', 'souvient', 'passe'];
const ACCROCHE = [{t: 'IL RECHARGE', taille: 140}, {t: 'LA PAGE.', taille: 140}, {t: 'TOUT EST EFFACÉ.', taille: 104, c: '#ffd84a'}];

export const Sos05: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.max(0, PLANS.findIndex((p, k) => f >= s(p.t) && (k === PLANS.length - 1 || f < s(PLANS[k + 1].t))));
  const chaud = estChaud(f);
  const dans = (a: number, b: number) => f >= s(a) && f < s(b);
  const alerte = dans(0, 1.3) || dans(3.74, 4.66) || dans(9.04, 10.55) || dans(16.5, 18.42) || dans(59.2, 60.2);
  const eclair = Math.max(...ECLAIRS.map((t) => (f >= s(t) ? Math.exp(-(f - s(t)) / 5) : 0)));
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {PLANS.map((p, k) => {
        const a = s(p.t), b = k === PLANS.length - 1 ? DUREE_SOS_05 : s(PLANS[k + 1].t);
        const el = p.el(b - a);
        return <Sequence key={k} from={a} durationInFrames={b - a} premountFor={20}>{p.sec ? el : <Coupe sens={p.sens ?? 1}>{el}</Coupe>}</Sequence>;
      })}
      {chaud && <Rayons force={0.14} />}
      <Poussiere n={chaud ? 34 : 22} couleur={chaud ? '255,236,205' : '255,214,190'} />
      <Etalonnage ambiance={chaud ? 'repare' : 'panne'} pulse={chaud ? 0 : alerte ? 0.55 + 0.45 * Math.sin(f / 3.4) : 0.22} />
      {eclair > 0.02 && <AbsoluteFill style={{background: `rgba(255,226,160,${0.62 * eclair})`, mixBlendMode: 'screen'}} />}
      <Accroche lignes={ACCROCHE} fin={s(1.3)} />
      {PLANS[i].clair && <AbsoluteFill style={{background: PLANS[i].y ? 'linear-gradient(180deg, transparent 71.5%, rgba(22,18,34,.62) 76%, rgba(22,18,34,.8) 100%)' : 'linear-gradient(180deg, transparent 66%, rgba(22,18,34,.7) 71.5%, rgba(22,18,34,.86) 100%)'}} />}
      <SousTitresSOS mots={mots} cles={CLES} y={PLANS[i].y ?? 1360} />
      <Bande voix="videos/sos-05/voix.mp3" mots={mots} effets={effets} ambiance="ambiances/classe.mp3" volAmbiance={0.12} />
      <Audio src={staticFile('banque/musique.mp3')} volume={(k) => (mots.some((m) => k / 30 > m.s - 0.25 && k / 30 < m.e + 0.35) ? 0.036 : 0.062)} />
      {VRAIS.map(([t, son, vol, dur], k) => <Sequence key={k} from={s(t)} durationInFrames={dur}><Audio src={staticFile(`banque/${son}.mp3`)} volume={(q) => vol * Math.min(1, (dur - q) / 8)} /></Sequence>)}
    </AbsoluteFill>
  );
};
