import motsEn from '../../../videos/en/1/mots.json';
import motsFr from '../../../videos/1/mots.json';
import type {Plan} from '../../camera/camera';
import type {Mot} from '../../ui/SousTitres';
import {chute, ETIQUETTES, etat, plan, PLANS, type Etat, type Etiq} from './scenes';

/** Tout ce qui change d'une langue à l'autre. Les scènes 3D (scenes.ts) restent communes, écrites dans le temps de la voix française. */
type Version = {
	mots: Mot[]; duree: number; /** mixage dans public/ */ son?: string; /** écran verrouillé */ date?: string;
	question?: {lignes: string[]; fin: number; haut?: number}; plans: Plan[]; etiquettes: Etiq[]; etat: (t: number) => Etat;
};
const fr: Version = {mots: motsFr, duree: 78.74, son: 'mixage-1.mp3', plans: PLANS, etiquettes: ETIQUETTES, etat};

/* ---------- anglais ---------- */
const net = (s: string) => s.toLowerCase().replace(/[^\w']/g, '');
/** Instant où la voix anglaise prononce `texte` (début du premier mot). */
const quand = (texte: string) => {
	const q = texte.split(' ').map(net), i = motsEn.findIndex((_, k) => q.every((w, j) => net(motsEn[k + j]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${texte} » absent de la voix anglaise`);
	return motsEn[i].t;
};
const avant = (texte: string) => quand(texte) - 0.08;

const ACCROCHE = {stylo: avant('but not to'), fin: avant('Tap your screen')};
/** Repères : [instant anglais, instant français de la même action]. Entre deux repères, la scène s'étire ou se resserre. */
const REPERES: [number, number][] = [
	[ACCROCHE.fin, 0.05], [quand('plastic pen') + 0.3, 1.2], [quand('Nothing. Now') + 0.04, 2.48], [avant('Now tap'), 3.38], // 1. stylo
	[quand('sausage. It') + 0.3, 4.3], [quand('It opens') - 0.06, 4.96], [avant("And that's not"), 5.72], // 2. saucisse
	[quand('In 2010') - 0.04, 7.0], [quand('actually did') - 0.12, 8.75], [quand('so they could') - 0.04, 10.9], [avant('So how does'), 12.5], // 3. hiver
	[quand('finger and a') - 0.38, 14.1], [avant('Open it up'), 15.72], // 4. doigt ou saucisse
	[quand("there's a grid") + 0.04, 17.5], [avant('Some run this'), 18.9], // 5. on l'ouvre
	[quand('some run that') - 0.02, 20.02], [avant('You look at'), 21.1], [quand('and you\'ve never') - 0.09, 22.2], [avant('At every crossing'), 23.58], // 6. les lignes
	[quand("crossing, there's") - 0.04, 23.95], [quand('tiny electric'), 24.75], [avant("And you? You're"), 26.3], // 7. la charge
	[avant('You conduct'), 28.18], [avant('When your finger'), 29.95], [quand('lands, it') + 0.1, 30.62], [quand('pulls a') + 0.08, 31.2], [quand('that charge') + 0.05, 31.95], [avant('Plastic takes'), 32.6], // 8. ton doigt
	[quand('takes nothing') + 0.3, 33.4], [avant('But a sausage'), 34.5], [quand('sausage is') + 0.28, 35.28], [avant('To your phone'), 36.7], // 9. stylo, puis saucisse
	[avant('One problem'), 38.76], [quand('some charge is'), 40.2], [quand('but where') - 0.05, 40.9], [avant('So a chip'), 42.24], // 10. mais où
	[quand('grid, line') + 0.28, 43.62], [quand('Normal. Normal.') - 0.12, 45.32], [quand('Normal. There') - 0.12, 46.4], [quand('There. It') - 0.12, 47.35], // 11. ligne après ligne
	[avant('Next problem'), 48.72], [quand('huge. It') - 0.2, 50.1], [quand('It covers') - 0.06, 50.95], [avant('So the chip'), 53.14], [quand('and works out') + 0.1, 54.8], [quand('center. And') + 0.05, 55.42], [avant('And on most'), 56.22], // 12. ton doigt est énorme
	[avant("That's also why") - 0.01, 61.4], [avant("That's also why"), 63.7], [quand('goes crazy'), 64.7], [avant('Water conducts'), 66.05], // 13 et 14. 120 fois, la pluie
	[avant('So your phone'), 67.72], [quand('your finger. It') + 0.2, 69.5], [avant('It just noticed'), 69.9], [quand('went missing') - 0.05, 71.2], [quand('missing. ') + 0.25, 71.9], // 15. jamais senti
];
/** Temps anglais → temps français, et l'inverse. */
const lire = (r: [number, number][], x: number) => {
	const i = Math.min(r.length - 2, Math.max(0, r.findIndex((p, k) => k === r.length - 1 || x < r[k + 1][0]))), [a, u] = r[i], [b, v] = r[i + 1];
	return u + ((x - a) / (b - a)) * (v - u);
};
const versFr = (t: number) => lire(REPERES, t);
const versEn = (s: number) => lire(REPERES.map(([a, b]) => [b, a]), s);

/** Seul ajout anglais : la question, avec les mêmes objets. La saucisse déverrouille, le stylo ne fait rien. */
const accroche = (t: number): Etat => {
	const e = etat(0), touche = quand('sausage, but'), saucisse = t < ACCROCHE.stylo + 0.12;
	const flotte = 0.12 * Math.sin(t * 3), coup = (d: number) => 1.7 * Math.abs(Math.sin((Math.PI * (t - d)) / 0.52));
	const pen = quand('pen? Tap') + 0.06;
	return {...e, ecran: saucisse && t > touche + 0.08 ? 'deverrouille' : 'verrou', avancee: saucisse ? Math.min(1, Math.max(0, (t - touche - 0.08) / 0.3)) : 1, allume: 1,
		saucisse: {position: [1.75, 1.06 + (saucisse ? chute(t, 3.4, touche, 0.5, 0.3) : 2.6 + flotte), 0.8], rotation: [-0.12, 0, -0.2]},
		stylo: {position: [-0.9, 1.035 + (saucisse ? 0.9 + flotte : t < pen ? coup(pen) : 0.3 * coup(pen) * Math.exp(-(t - pen) * 3)), 1.0], rotation: [-0.1, 0.3, 0.12]}};
};
/** Les plans français dans l'ordre, sans le GPS (absent du script anglais). La scène 13, plus courte, n'en garde que deux, et le dernier plan part plus tôt pour durer assez. */
const garde = (p: Plan) => p.debut > 0 && p.debut < 72 && ![56.22, 58.6, 60.12, 62.0, 71.5].includes(p.debut);
const PLUIE = avant("That's also why");
const plansEn: Plan[] = [
	plan(0, [13.4, 14.4, 28.6], [0.2, 5.3, 0], [12.8, 13.8, 27.6], [0.2, 5.2, 0]),
	plan(ACCROCHE.stylo, [-11.6, 10.2, 24], [0.2, 5.0, 0.2], [-11.0, 9.7, 23], [0.2, 5.0, 0.2], 45, 24, 0.45),
	{...PLANS[0], debut: ACCROCHE.fin},
	...PLANS.filter(garde).map((p) => ({...p, debut: p.debut === 63.7 ? PLUIE : versEn(p.debut)})),
	{...PLANS.find((p) => p.debut === 58.6)!, debut: avant('And on most')},
	{...PLANS.find((p) => p.debut === 56.22)!, debut: quand('120 times') - 0.1},
	{...PLANS.find((p) => p.debut === 71.5)!, debut: quand('a little electricity')},
].sort((a, b) => a.debut - b.debut);

const [e2010, verre, grille, rien, eauSel, puce, normal1, normal2, baisse, fois120] = ETIQUETTES;
const etiquettesEn: Etiq[] = [
	{...e2010, debut: quand('2010, people'), fin: quand('actually did') - 0.2},
	{...verre, texte: 'GLASS', debut: quand("glass, there's"), fin: avant('Some run this')},
	{...grille, texte: 'GRID', debut: quand('grid of invisible'), fin: avant('Some run this')},
	{...rien, texte: 'NOTHING', debut: quand('nothing. But') + 0.18, fin: avant('But a sausage')},
	{...eauSel, texte: 'SALT + WATER', debut: quand('salt and water') + 0.05, fin: avant('To your phone')},
	{...puce, texte: 'CHIP', debut: quand('chip checks'), fin: quand('line by line') - 0.2},
	{...normal1, debut: quand('Normal. Normal.'), fin: quand('Normal. There') - 0.04},
	{...normal2, debut: quand('Normal. There'), fin: quand('There. It') - 0.15},
	{...baisse, texte: 'DROP', debut: quand('There. It') + 0.15, fin: avant('Next problem')},
	{...fois120, texte: '120 TIMES / SEC', debut: quand('120 times'), fin: PLUIE},
];
const en: Version = {
	mots: motsEn, duree: 74, son: 'mixage-en-1.mp3', date: 'MONDAY, JUNE 12',
	question: {lignes: ['WHY DOES YOUR PHONE', 'REACT TO A *SAUSAGE*,', 'BUT NOT A *PEN*?'], fin: ACCROCHE.fin, haut: 120},
	plans: plansEn, etiquettes: etiquettesEn, etat: (t) => (t < ACCROCHE.fin + 0.12 ? accroche(t) : etat(versFr(t))),
};
export const VERSIONS = {fr, en};
/** Pour outils/sons.py : les bruitages suivent les mêmes repères que l'image. */
const tape = quand('pen? Tap') + 0.06;
export const SONS_EN = {duree: en.duree, reperes: REPERES, plans: plansEn.map((p) => p.debut), saucisse: quand('sausage, but'), stylo: [tape - 0.52, tape]};
