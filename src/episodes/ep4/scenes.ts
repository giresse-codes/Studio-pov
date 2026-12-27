import mots from '../../../videos/4/mots.json';
import type {Plan, Vue} from '../../camera/camera';
import {PF} from '../../lieux/Hall1854';
import {BARRE, CABLES, JEU, MACH, PENTE} from '../../objets/Ascenseur';
import {saisir, type Pose4} from '../../objets/Perso4';
import type {Tex4} from './ressources';

type V3 = [number, number, number];
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
/** Instant où la voix prononce `texte` : les scènes suivent automatiquement la voix. */
export const quand = (texte: string) => { const q = texte.split(' ').map(net), i = mots.findIndex((_, k) => q.every((w, j) => net(mots[k + j]?.m ?? '') === w)); if (i < 0) throw new Error(`« ${texte} » absent de la voix`); return mots[i].t; };
const avant = (texte: string) => quand(texte) - 0.12;
export const S = {
	fil: avant('Si ta cabine'), films: avant('comme dans les'), lache: avant('Un câble qui'), fini: quand('fini'), plusieurs: avant('Alors on en met'), quatre: avant('Souvent quatre'), huit: quand('huit'), suffit: avant('un seul suffit'), controle: avant('On les contrôle'), change: avant('on les change'), tous: avant('Mais imagine'), cassent: quand('cassent tous') + 0.12,
	rails: avant('Alors ta cabine'), acier: avant('rails en acier'), machoires: avant('Et sous le'), pretes: avant('prêtes à'), comment: avant('Mais comment elles'), roue: avant('En haut, une'), vitesse: avant('tourne à la'), reliee: avant('reliée par'), trop: avant('Si tu vas'), bloque: quand('bloque'), tire: avant('La cordelette tire'), serrent: avant('Et les mâchoires'), stop: quand('Stop'), personne: avant('Personne n\'appuie'), propre: avant('C\'est ta propre'), declenche: quand('déclenche'),
	otis: avant('Ce frein, Elisha'), york: avant('à New York'), monte: avant('Il est monté'), foule: avant('devant la foule'), couper: avant('et il a'), corde: quand('corde'), reste: avant('Il est resté'), bas: avant('Mais il peut'), loin: avant('si l\'ascenseur'), amort: avant('Alors au fond'), course: avant('pour la fin'), donc: avant('Donc le câble'), coince: avant('tu restes'), danger: avant('Le vrai danger'), voisin: avant('c\'est le voisin'), veut: quand('qui veut'),
};
/** Instants de la voix. Chaque langue donne les siens (versions.ts) ; plans et scènes les suivent. */
export type Instants = typeof S;
export const FOND = -80, COUPE1 = 0.42;
const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const u = borne(x); return u * u * (3 - 2 * u); }, rampe = (t: number, a: number, b: number) => borne((t - a) / (b - a));

/* ---- caméra : `suit` = plan attaché à la cabine */
export type Plan4 = Plan & {suit?: boolean};
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, flou = 0, o: Partial<Plan4> & {net?: number} = {}): Plan4 => { const d = (a: V3, b: V3) => o.net ?? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return {debut, de: vu(p0, c0, fov, d(p0, c0), flou), a: vu(p1, c1, fov, d(p1, c1), flou), ...o}; };
const D: [number, number] = [1, 0], G: [number, number] = [-1, 0], B: [number, number] = [0, -1], H: [number, number] = [0, 1];
export type Corps = {position: V3; tour: number; pose: Pose4; tete: keyof Tex4['tetes']; regard: [number, number]};
export type Etat = {y: number; serre: number; etincelles?: number; attaches: boolean[]; tendus: boolean[]; rompu?: number; use?: number; heros: Corps; voisin?: Corps; levier: number};
const tousV = (f: (i: number) => boolean) => CABLES.map((_, i) => f(i));
const SEUL = 3;
export const MONTEE = JEU / PENTE;
export const PLATEAU = 9.4, SOUS = 2.42; // hauteur libre de l'amortisseur ; dessous de la cabine
const contact = FOND + PLATEAU + SOUS;

/** Plans, positions et poses de l'épisode, pour les instants d'une langue. */
export const creer = (S: Instants) => {
const PLANS: Plan4[] = [
	plan(0, [4.6, 70.5, 10.5], [0.9, 72.6, 0], [4.0, 70, 9.5], [0.6, 72.2, 0], 42, 0.5, {suit: true}),
	plan(0.98, [7.8, 48, 48], [0, 22, 0], [6.3, 43, 44], [0, 19, 0], 46, 0.2, {suit: true, net: 45}),
	plan(S.fil, [-17, 41, 50], [0.2, 19.5, 0], [-13, 37, 46], [0.2, 18.5, 0], 46, 0.15, {suit: true, coupe: D}),
	plan(S.films, [3.2, 13.5, 16.5], [0, 15.2, 0], [2.4, 13.8, 14.5], [0, 15.5, 0], 40, 0.35, {suit: true, coupe: B}),
	plan(S.lache, [4.2, 36, 11], [0.4, 37.6, 0], [3.4, 36.4, 8.4], [0.4, 37.6, 0], 40, 0.5, {suit: true, coupe: H}),
	plan(S.plusieurs, [9, 42, 23], [0, 33, 0], [6, 40, 21], [0, 33.2, 0], 46, 0.25, {suit: true, coupe: D}),
	plan(S.huit + 0.75, [-5.5, 25.6, 13], [0.2, 36, 0], [-4.5, 25.8, 12], [0.2, 37, 0], 52, 0.3, {suit: true}),
	plan(S.suffit, [10, 32, 58], [0, 20, 0], [7, 29, 54], [0, 19.5, 0], 42, 0.1, {suit: true, coupe: G}),
	plan(S.controle, [3.4, 33.2, 10], [0, 33.6, 0], [2.4, 33.8, 9.4], [0, 33.8, 0], 40, 0.5, {suit: true, coupe: H}),
	plan(S.change, [-4.2, 31.6, 13], [1.0, 33.4, 0], [-3.2, 32.2, 12], [1.0, 33.6, 0], 42, 0.4, {suit: true}),
	plan(S.tous, [-3.2, 42, 19], [3.6, 39.0, 0], [-2.4, 41, 17], [3.0, 38.9, 0], 46, 0.4, {suit: true, coupe: D}),
	plan(S.cassent + 0.40, [15, 26, 62], [0, 8, 0], [12, 20, 60], [0, -4, 0], 46, 0.05, {coupe: B}),
	plan(S.rails, [14, 22, 132], [0, 3.5, 0], [10, 18, 127], [0, 3, 0], 38, 0.05, {coupe: G}),
	plan(S.acier, [1.5, 31, 15], [8.6, 25.6, 0], [2.2, 28.5, 13.5], [8.6, 25.2, 0], 42, 0.4, {suit: true, coupe: D}),
	plan(S.machoires, [-12, -7, 40], [1.5, 4.5, 0], [-9, -7.5, 36], [2, 3, 0], 44, 0.2, {suit: true, coupe: B}),
	plan(S.pretes, [-1.6, -8.2, 8.6], [8.6, -5.0, 0], [-0.4, -7.6, 7.6], [8.6, -4.9, 0], 40, 0.4, {suit: true}),
	plan(S.comment, [-3.6, 14.6, 17], [0, 15.6, 0], [-2.6, 15.2, 15.2], [0, 16.2, 0], 40, 0.35, {suit: true, coupe: G}),
	plan(S.roue - 0.1, [-7, 101.5, 20.5], [9, 99.6, 5.4], [-4.5, 101, 17.5], [9, 99.9, 5.4], 40, 0.4),
	plan(S.vitesse + 0.35, [-24, 68, 74], [3, 63, 0], [-20, 62, 70], [3, 57, 0], 46, 0.05, {coupe: G}),
	plan(S.reliee, [1.5, 97, 17], [9, 96, 5.4], [-1.5, 47, 20], [9, 42, 3.4], 44, 0.3, {coupe: D}),
	plan(S.trop, [-6.4, 101.8, 13.4], [9, 99.7, 5.4], [-3.6, 101.2, 11.4], [9, 99.8, 5.4], 40, 0.4, {coupe: H}),
	plan(S.tire, [2.6, -5.2, 13], [8.7, -8.0, 1.6], [3.2, -5.6, 12], [8.7, -7.4, 1.6], 40, 0.4, {suit: true, coupe: B}),
	plan(S.serrent, [-2.4, -7.0, 3.6], [8.4, -5.0, 0], [-1.6, -6.8, 3.2], [8.4, -4.9, 0], 36, 0.2, {suit: true, coupe: D, net: 11}),
	plan(S.personne, [1.0, 15.4, 18.5], [1.5, 13.6, -3], [1.6, 15, 16.5], [2.0, 13.4, -3], 42, 0.2, {suit: true, coupe: G}),
	plan(S.propre, [-19, 2, 56], [0, 14, 0], [-16, -1, 50], [0, 6, 0], 46, 0.05, {coupe: D}),
	// 1854
	plan(S.otis, [44, 40, 122], [0, 34, 0], [34, 33, 108], [0, 36, 0], 52, 0, {coupe: D}),
	plan(S.york, [-52, 74, 84], [0, 24, 0], [-44, 66, 76], [0, 26, 0], 50, 0, {coupe: G}),
	plan(S.monte, [11, 9, 25.5], [0, 15, 0], [8, 10, 24.5], [0, 40, 0], 62, 0.05, {coupe: D}),
	plan(S.foule, [-9, 27, 2], [3, 14.6, 40], [-6, 26, 4], [3, 14.8, 40], 46, 0.12, {coupe: G}),
	plan(S.couper, [-2.6, 78.2, 20], [1.0, 76.4, 0], [-1.6, 77.8, 17.5], [0.8, 76.4, 0], 38, 0.3, {coupe: H}),
	plan(S.corde + 0.45, [26, 33, 98], [0, 38, 0], [20, 31, 88], [0, 40, 0], 52, 0.05, {coupe: B}),
	// fond du puits
	plan(S.bas, [-1.5, -76.5, 21], [0, -48, 0], [-1.0, -76.5, 19.5], [0, -52, 0], 62, 0.05, {coupe: H}),
	plan(S.loin, [20, -44, 62], [0, -62, 0], [16, -50, 56], [0, -65, 0], 46, 0.05, {coupe: G}),
	plan(S.amort, [-9, -70.5, 25], [0, -74.6, 1], [-7, -71.5, 22], [0, -74.6, 1], 44, 0.2, {coupe: B}),
	plan(S.course, [10, -75.6, 17], [2.4, -73.8, 1.6], [8.5, -75.6, 15.5], [2.4, -74.4, 1.6], 42, 0.35, {coupe: D}),
	// retour
	plan(S.donc, [7.8, 48, 48], [0, 22, 0], [6.8, 45, 45], [0, 20, 0], 46, 0.2, {suit: true, coupe: H, net: 45}),
	plan(S.coince, [-16, 30, 92], [0, 18, 0], [-13, 27, 86], [0, 17.5, 0], 40, 0.05, {coupe: G}),
	plan(S.danger, [-2.6, 15.8, 15.5], [-2.9, 15.5, 0], [-2.6, 15.8, 14.6], [-2.8, 15.6, 0], 36, 0.35, {suit: true, coupe: D}),
	plan(S.voisin, [0.5, 15.9, 29.5], [-0.1, 14.0, 0], [0.1, 15.9, 28], [-0.1, 14.2, 0], 42, 0.25, {suit: true}),
];

/* ---- la cabine */
const g = 70;
/** Hauteur du plancher de la cabine (0 = à l'étage). */
const yCabine = (t: number) => {
	if (t < S.fil) return 0.10 * Math.exp(-Math.max(0, t - COUPE1) * 3) * Math.sin(Math.max(0, t - COUPE1) * 38) - 0.5 * borne((t - COUPE1) / 0.1);
	if (t < S.lache) return -0.35 * Math.max(0, Math.sin((t - S.fil) * 2.3)) ** 8;
	if (t < S.cassent) return 0;
	if (t < S.rails) return -0.5 * g * (t - S.cassent) ** 2;
	if (t < S.comment) return 11 - 3.1 * (t - S.rails);
	if (t < S.roue - 0.1) return 0;
	if (t < S.reliee) return 62 - 9 * (t - S.roue);
	if (t < S.trop) return 40 - 6 * (t - S.reliee);
	if (t < S.serrent) return 20 - 9 * (t - S.trop);
	if (t < S.personne) { const v = 9, a = S.serrent + 0.45, u = Math.max(0, t - a); return 14 - v * Math.min(t, a) + v * S.serrent - v * 0.12 * (1 - Math.exp(-u / 0.12)); }
	if (t < S.propre) return 0;
	if (t < S.otis) { const a = S.declenche + 0.10, f = (x: number) => 30 - 6 * (x - S.propre) - 0.5 * 22 * (x - S.propre) ** 2, u = t - a, v = 6 + 22 * (a - S.propre); return u < 0 ? f(t) : f(a) - v * 0.07 * (1 - Math.exp(-u / 0.07)); }
	if (t < S.bas) return 0;
	if (t < S.donc) return hautBas(t);
	return 17;
};
const hautBas = (t: number) => { if (t < S.loin) return -22 - 12 * (t - S.bas); if (t < S.amort) return -46 - 5 * (t - S.loin); const c = S.amort + 1.25; if (t < c) return contact + 4.6 * (c - t); const u = t - c; return contact - 3.3 * (1 - Math.exp(-u * 1.4)) + 0.25 * Math.sin(u * 6) * Math.exp(-u * 2); };
/** Longueur de cordelette déroulée et angle de la roue (rayon 2,6). */
const course = (t: number) => { if (t < S.trop) return -9 * (t - S.roue); const v = 9, T = Math.min(t, S.bloque) - S.trop, acc = 0.5 * 26 * T * T; return -v * (S.trop - S.roue) - v * T - acc; };
const ecartMasses = (t: number) => t < S.trop ? 0.10 + 0.03 * Math.sin(t * 9) : 0.10 + 0.90 * doux((t - S.trop - 0.3) / (S.bloque - S.trop - 0.3));

/** Pose des cinq autres câbles, un par un. */
const poseCable = (t: number, i: number) => { const o = [0, 5, 1, 4, 2].indexOf(i); if (o < 0) return 0; const a = S.plusieurs + 0.35 + o * 0.30, u = (t - a) / 0.26; return u < 0 ? 200 : u < 1 ? 46 * (1 - u * u) : 0.7 * Math.abs(Math.sin((u - 1) * 5)) * Math.exp(-(u - 1) * 2.4); };
const POSES = [0, 1, 2, 3, 4].map((o) => S.plusieurs + 0.35 + o * 0.30 + 0.26);
/** Les cinq câbles s'écartent : 0 = en place, 1 = partis sur les côtés. */
const ecarteCable = (t: number) => t < S.suffit || t > S.controle ? 0 : doux((t - S.suffit - 0.15) / 0.5);
const etat = (t: number): Etat => {
	const y = yCabine(t), tr = 0.02 * Math.sin(t * 31), bras = {gauche: saisir(-1, -BARRE.x * 10, BARRE.y * 10), droite: saisir(1, BARRE.x * 10, BARRE.y * 10)};
	const accroche: Pose4 = {tete: [0.42 + tr, 0.10 + 0.08 * Math.sin(t * 5), 0.06], penche: [0, 0, 0.012 * Math.sin(t * 9)], ...bras};
	const peur: Corps = {position: [0, 0, 0.6], tour: Math.PI, pose: accroche, tete: 'heros-peur', regard: [0, 0.25]};
	const libre = (a: number, b: number): Pose4 => ({tete: [a, b, 0.03], gauche: {epaule: [0.05 + 0.01 * Math.sin(t * 2), 0, 0.10], coude: [0.22, 0, 0]}, droite: {epaule: [0.02, 0, 0.12], coude: [0.25, 0, 0]}});
	const pleins = tousV(() => true), seul = tousV((i) => i === SEUL), aucun = tousV(() => false), base = {y, serre: 0, attaches: pleins, tendus: pleins, levier: 0};
	const debout = (tete: Corps['tete'], a: number, b: number, regard: [number, number]): Corps => ({position: [0, 0, 0.6], tour: Math.PI, pose: libre(a, b), tete, regard});
	if (t < S.fil) return {...base, tendus: tousV((i) => i !== 4), rompu: t, heros: peur};
	if (t < S.films) return {...base, attaches: seul, tendus: aucun, use: 0.1 + 0.25 * rampe(t, S.fil, S.films), heros: peur};
	if (t < S.lache) return {...base, attaches: seul, tendus: aucun, use: 0.4, heros: {...peur, pose: {...accroche, tete: [0.30 + tr - 0.34 * doux((t - S.films - 1.0) / 0.3), 0.10, 0.06]}, regard: [0, 0.28 * (1 - doux((t - S.films - 1.0) / 0.2))]}};
	if (t < S.plusieurs) return {...base, attaches: seul, tendus: aucun, use: 0.45 + 0.55 * rampe(t, S.lache, S.fini), heros: peur};
	if (t < S.suffit) return {...base, attaches: tousV((i) => i === SEUL || poseCable(t, i) < 40), heros: debout('heros-calme', 0.05, 0.1, [0, 0.1])};
	if (t < S.controle) return {...base, attaches: ecarteCable(t) > 0.05 ? seul : pleins, heros: debout('heros-calme', 0.12, 0.15 * Math.sin(t * 2), [0, 0.15])};
	if (t < S.tous) return {...base, heros: debout('heros-calme', 0.05, 0.1, [0, 0.1])};
	if (t < S.rails) return {...base, attaches: t < S.cassent ? seul : aucun, tendus: t < S.cassent ? seul : aucun, heros: peur};
	if (t < S.comment) return {...base, attaches: aucun, tendus: aucun, serre: t < S.pretes ? 0 : 0.42 * Math.abs(Math.sin((t - S.pretes) * 5)), heros: {...peur, pose: {...accroche, tete: [0.05, 0.15, 0]}, regard: [0.1, -0.35]}};
	if (t < S.roue) return {...base, attaches: aucun, tendus: aucun, heros: {...peur, pose: {...bras, penche: [0, 0, 0], tete: [0.04 + 0.34 * doux((t - S.comment - 0.8) / 0.4), 0.12, 0.10]}, regard: [0, 0.25 * doux((t - S.comment - 0.8) / 0.3)]}};
	if (t < S.tire) return {...base, attaches: aucun, tendus: aucun, heros: peur};
	if (t < S.serrent) return {...base, attaches: aucun, tendus: aucun, serre: 0.75 * doux((t - S.tire - 0.15) / 0.55), heros: peur};
	if (t < S.personne) return {...base, attaches: aucun, tendus: aucun, serre: borne((t - S.serrent - 0.25) / 0.2), etincelles: t < S.stop + 0.55 ? t - S.serrent - 0.35 : undefined, heros: peur};
	if (t < S.propre) return {...base, attaches: aucun, tendus: aucun, serre: 1, heros: {...peur, position: [-1.1, 0, -0.8], tour: Math.PI - 0.35, tete: 'heros-calme', regard: [-0.35, -0.12], pose: {...libre(0.05, -0.55), penche: [0, 0, 0]}}};
	if (t < S.otis) { const a = t - S.declenche - 0.02; return {...base, attaches: aucun, tendus: aucun, serre: borne(a / 0.1), etincelles: a > 0 && a < 0.7 ? a : undefined, heros: peur}; }
	if (t < S.donc) return {...base, attaches: aucun, tendus: aucun, serre: 0, heros: debout('heros-calme', -0.15, 0.1, [0, -0.2])};
	if (t < S.coince) return {...base, serre: 1, tendus: tousV((i) => i !== 4), rompu: 2.4 + t - S.donc, heros: {...debout('heros-calme', 0.35, 0.05, [0, 0.25]), pose: {...bras, tete: [0.35, 0.05, 0]}}};
	const souffle = doux((t - S.coince - 0.5) / 0.3) * (1 - doux((t - S.coince - 1.5) / 0.3)), vers = doux((t - S.voisin - 0.05) / 0.22), parle = t > S.veut - 0.25 && Math.sin((t - S.veut) * 21) > -0.45;
	const h: Corps = {position: [-2.9, 0.12 * Math.sin(t * 2.2) * 0, 0.9], tour: Math.PI - 0.10, tete: t < S.coince + 1.75 && t > S.coince + 0.35 ? 'heros-ouf' : 'heros-calme', regard: t < S.voisin ? [0.45 * doux((t - S.danger - 0.35) / 0.15), 0.05] : [0.45 * (1 - doux((t - S.veut) / 0.12)), 0.09], pose: {...libre(0.03 - 0.16 * souffle, 0.05), penche: [0.03 * souffle, 0, 0]}};
	return {...base, serre: 1, attaches: pleins, tendus: tousV((i) => i !== 4), rompu: 9, heros: h, voisin: {position: [3.1, 0, -0.6], tour: Math.PI - 0.42 * vers, tete: parle ? 'voisin-parle' : 'voisin', regard: [-0.25 * vers, 0.05], pose: {tete: [0.02, -0.34 * vers, -0.07 * vers], droite: {epaule: [0.05 + 0.23 * vers, 0, 0.10], coude: [0.3 + (1.65 + 0.12 * Math.sin(t * 9)) * vers, 0.25 * vers, 0]}, gauche: {epaule: [0.05, 0, 0.12], coude: [0.4, 0, 0]}}}};
};
/** Démonstration de 1854. */
const demo = (t: number) => { const h = S.corde - 0.08, m = (x: number) => PF.bas + (PF.haut - PF.bas) * doux((x - S.monte + 0.2) / (S.couper - S.monte + 0.2)), u = t - h;
	return {y: (t < S.monte - 0.2 ? (t < S.york ? 16 : PF.bas) : m(t)) - (u > 0 ? 1.7 * Math.min(1, (u / 0.10) ** 2) : 0), coupe: u, hache: t < S.couper + 0.3 ? 0.9 + 0.05 * Math.sin(t * 5) : u < 0 ? 0.9 + 0.35 * doux((t - S.couper - 0.3) / 0.3) - 1.25 * borne((t - h + 0.09) / 0.09) : 0, joie: t - S.reste - 0.05, bras: t >= S.couper && t < S.corde + 0.45}; };
	return {S, PLANS, yCabine, course, ecartMasses, poseCable, POSES, ecarteCable, etat, demo};
};
export type Jeu = ReturnType<typeof creer>;
void MACH;
