import motsFr from '../../../videos/2/mots.json';
import motsEn from '../../../videos/en/2/mots.json';
import type {Plan} from '../../camera/camera';
import type {Mot} from '../../ui/SousTitres';
import {calerSur, inverse, lire, type Repere} from '../calage';
import {ETIQUETTES, PLANS, type Etiq} from './scenes';

/** Tout ce qui change d'une langue à l'autre. Les scènes 3D (scenes.ts) restent communes. */
type Version = {
	mots: Mot[]; duree: number; son: string; question?: {lignes: string[]; fin: number; haut?: number};
	plans: Plan[]; etiquettes: Etiq[]; /** temps de la vidéo → temps des scènes (voix française) */ scene: (t: number) => number;
};
const fr: Version = {mots: motsFr, duree: 86.64, son: 'mixage-2.mp3', plans: PLANS, etiquettes: ETIQUETTES, scene: (t) => t};

/* ---------- anglais ---------- */
const {quand, avant} = calerSur(motsEn);
/** Accroche : « your phone know where you are » = le point se pose sur le téléphone ; puis le satellite. */
const SAT = avant('when the satellites'), ACCROCHE: Repere[] = [[0, 6.88], [SAT, 6.88 + SAT]];
const SIGNES = quand('idea. You') + 0.92, POINT = avant('But your blue');
/** 0,967 s = deux battements complets des bras : la boucle ne se voit pas. */
const BOUCLE = (4 * Math.PI) / 13;
const SEUL = avant('But one satellite'), DEUX = avant('Add a second'), POURQUOI = avant('So why do'), CIEL = avant('So the sky'), ASSIS = avant('Your phone is just');
const REPERES: Repere[] = [
	[SAT, 0], [quand('idea. You') + 0.02, 4.0], [quand('idea. You') + 0.5, 4.52], [SIGNES, 4.98], // 1 et 2. le satellite frôle, plongée, le passant (en boucle)
	[POINT, 5.96], [quand('right corner') - 0.12, 7.62], [avant("So who's tracking"), 9.1], [quand('Nobody. Look') - 0.35, 10.45], [quand('Nobody. Look'), 10.52], [avant('Look inside'), 11.72], // 3. le bon coin de rue
	[quand('atomic clock') - 0.12, 14.34], [quand('antenna. That\'s') - 0.12, 15.5], [avant('From twelve thousand'), 17.6], // 4. l'horloge et l'antenne
	[quand('miles up') - 0.45, 18.3], [quand('miles up') + 0.55, 19.3], [avant("here's where I"), 21.16], // 5. vingt mille kilomètres
	[avant('It talks. It'), 23.72], [avant('Like a radio'), 25.6], [avant('Your phone picks'), 26.74], // 6. il parle, il n'écoute pas
	[quand('up the message') - 0.05, 27.5], [quand('checks the clock.') + 0.25, 28.78], [quand('late. Just') - 0.08, 30.1], [avant('about seven hundredths'), 31.96], [avant('And that delay'), 34.18], // 7. en retard
	[quand('distance. The') - 0.02, 35.6], [avant('The later the'), 36.72], [SEUL, 39.96], // 8. la règle
	[quand('gives you a') - 0.35, 40.35], [quand('circle. You'), 41.3], [avant('You could be'), 42.32], [avant('You could be') + 0.35, 42.72], [avant('You could be') + 0.351, 43.72], [DEUX, 45.48], // 9. un seul satellite
	[quand('two spots left.') - 0.04, 46.2], [avant('Add a third,'), 47.24], [quand('one spot.') - 0.15, 47.95], [quand('one spot.') + 0.4, 48.5], [POURQUOI - 0.001, 48.9], // 10. deuxième, troisième
	[POURQUOI, 50.42], [avant("Because your phone's"), 52.26], [avant('One millionth of'), 54.62], [quand("you're a thousand") - 0.55, 55.9], [quand('thousand feet') + 0.2, 57.1], [avant('The fourth one'), 58.38], // 11. l'horloge est nulle
	[quand('fixes the clock.') + 0.2, 58.95], [quand('fixes the clock.') + 0.4, 59.28], [avant("Here's the wild"), 60.58], // 12. le quatrième
	[avant('Time itself runs'), 62.0], [quand('up there. Thirty-eight') + 0.7, 64.9], [avant('Einstein saw it'), 69.18], [avant('Leave that alone,'), 71.06], // 13. là-haut, le temps
	[quand('drifts about') - 0.2, 71.45], [quand('six miles a') + 0.1, 72.9], [quand('miles a day.') + 0.4, 73.75], [CIEL - 0.001, 74.59], // 14. six miles
	[CIEL, 76.99], [ASSIS, 79.08], [74.3, 82.3], // 15. le ciel, puis le téléphone qui écoute
];
const versEn = (s: number) => lire(inverse(REPERES), s);
const scene = (t: number) => t < SAT ? lire(ACCROCHE, t) : t >= SIGNES && t < POINT ? 4.98 + ((t - SIGNES) % BOUCLE) : lire(REPERES, t) + 1e-6;

const pl = (debut: number) => PLANS.find((p) => p.debut === debut)!;
/** Mêmes cadrages, même ordre. Écartés : la cuisine (absente du script anglais), un plan trop court en scène 9, et la scène 15, remontée sur la voix. */
const plansEn: Plan[] = [
	{...pl(5.96), debut: 0, coupe: undefined}, {...pl(0), debut: SAT, coupe: [0, 1] as [number, number]},
	...PLANS.filter((p) => p.debut > 0 && p.debut < 74 && p.debut !== 43.92).map((p) => ({...p, debut: versEn(p.debut)})),
	{...pl(10.45), debut: avant("they don't know")},
	{...pl(76.98), debut: CIEL, coupe: [0, 1] as [number, number]}, {...pl(74.6), debut: ASSIS, coupe: undefined}, {...pl(79.08), debut: avant('listening, doing')},
].sort((a, b) => a.debut - b.debut);

const [signes, horloge1, horloge2, antenne, km, ici, retard, pieds, avance] = ETIQUETTES;
const etiquettesEn: Etiq[] = [
	{...signes, debut: SIGNES + 0.3, fin: avant("they don't know")},
	{...horloge1, texte: 'CLOCK', debut: quand('atomic clock') + 0.05, fin: quand("antenna. That's") - 0.2},
	{...horloge2, texte: 'CLOCK', debut: quand("antenna. That's"), fin: avant('From twelve thousand')},
	{...antenne, texte: 'ANTENNA', debut: quand("antenna. That's") + 0.05, fin: avant('From twelve thousand')},
	{...km, texte: '12,500 MI / 20,000 KM', x: 814, debut: quand('miles up'), fin: avant("here's where I")},
	{...ici, texte: 'HERE + TIME', debut: quand("here's the time."), fin: avant('It talks. It')},
	{...retard, texte: '0.07 S', debut: quand('seven hundredths'), fin: avant('And that delay')},
	{...pieds, texte: '1,000 FT / 300 M', debut: quand('feet away.'), fin: avant('The fourth one')},
	{...avance, texte: '+38 µs / DAY', debut: quand('Thirty-eight millionths'), fin: avant('Einstein saw it')},
];
const en: Version = {
	mots: motsEn, duree: 74.3, son: 'mixage-en-2.mp3', plans: plansEn, etiquettes: etiquettesEn, scene,
	question: {lignes: ['WHY DOES YOUR *PHONE*', 'KNOW WHERE YOU ARE,', 'WHEN THE *SATELLITES*', "DON'T?"], fin: quand('Seriously. No'), haut: 120},
};
export const VERSIONS2 = {fr, en};
/** Pour outils/sons2.py : les bruitages suivent les mêmes repères que l'image. */
export const SONS2_EN = {duree: en.duree, reperes: REPERES, plans: plansEn.map((p) => p.debut), point: lire(inverse(ACCROCHE), 7.72)};
