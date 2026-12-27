import motsFr from '../../../videos/3/mots.json';
import motsEn from '../../../videos/en/3/mots.json';
import type {Plan} from '../../camera/camera';
import type {Mot} from '../../ui/SousTitres';
import {calerSur} from '../calage';
import {planifier, S as S_FR, type Instants} from './scenes';

type V3 = [number, number, number];
export type Etiq3 = {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; barre?: number; taille?: number};
/** Tout ce qui change d'une langue à l'autre. Les scènes 3D restent communes : elles suivent les instants nommés `S`. */
type Version = {mots: Mot[]; duree: number; /** mixage dans public/ */ son?: string; S: Instants; plans: Plan[]; question: string[]; etiquettes: Etiq3[]; /** thermomètre mural */ fahrenheit?: boolean};

const etiquettes = (S: Instants, m: {tiede: string; froid: string; cuisine: string; compresseur: string; /** délais des deux étiquettes de température */ tot?: number; pres?: number}): Etiq3[] => [
	{texte: m.tiede, debut: S.chaude + (m.tot ?? 0.9), fin: S.froid, x: 300, y: 640, vise: [5.9, 19.6, 27.6]},
	{texte: m.froid, debut: S.froid + 0.45, fin: S.deplace - 0.1, x: 640, y: 1010, vise: [0.2, 8.2, 1.6], taille: 120, barre: S.pasFroid - S.froid - 0.35},
	{texte: m.cuisine, debut: S.jeter + (m.pres ?? 0.9), fin: S.jamais - 0.1, x: 780, y: 250, vise: [8.6, 15.8, -6.4]},
	{texte: m.compresseur, debut: S.comp - 0.1, fin: S.ecrase2 - 0.1, x: 640, y: 520, vise: [0.6, 2.86, 12.0]},
];
const fr: Version = {
	mots: motsFr, duree: 73.06, son: 'mixage-3.mp3', S: S_FR, plans: planifier(S_FR), question: ['POURQUOI TA CUISINE', '*CHAUFFE* QUAND TU LAISSES', 'LE *FRIGO OUVERT* ?'],
	etiquettes: etiquettes(S_FR, {tiede: '+2 °C', froid: 'FROID', cuisine: 'CUISINE : 25 °C', compresseur: 'COMPRESSEUR'}),
};

/* ---------- anglais : la même action que chaque instant français, sur la phrase équivalente ---------- */
const {quand, avant} = calerSur(motsEn);
export const S_EN: Instants = {
	essai: avant("It's a heat"), air: avant('you stand there,'), marche: avant('and for two'), puis: quand('Then the room') - 0.32, chaude: avant('gets warmer than'),
	froid: avant('Because a fridge'), pasFroid: quand('make cold.'), deplace: avant('It moves heat.'), parois: avant('Inside the walls,'), yaourts: avant('liquid running past'), vole: avant('And when a'),
	alcool: avant('Same as rubbing'), souffle: avant('blow on it,'), plein: avant("But now it's"), jeter: avant('dump it in'), jamais: avant('And heat never'),
	moteur: avant('So a motor'), ecrase: quand('crushes that gas.'), comp: quand('compressor, the thing'), ronronne: avant('the thing humming'), ecrase2: avant('Crushed gas gets'), grille: avant('So the heat'),
	tiede: avant("But the liquid's"), force: avant('So it gets'), derriere: avant('On the other'), glace: quand('freezing again.'), reparti: avant('And around it'),
	donc: avant('So with the'), rejette: avant('and throws it'), piece: avant('Into the same'), avec: avant('Plus the heat'), clim: avant("That's why an"), rue: avant('It dumps the'),
	ferme: avant('So close the'), fin: avant('The yogurt stays'),
};
const en: Version = {
	mots: motsEn, duree: 73.1, son: 'mixage-en-3.mp3', S: S_EN, plans: planifier(S_EN), question: ['WHY DOES YOUR KITCHEN', 'GET *HOTTER* WHEN YOU', 'LEAVE THE *FRIDGE OPEN*?'], fahrenheit: true,
	etiquettes: etiquettes(S_EN, {tiede: '+4 °F', froid: 'COLD', cuisine: 'KITCHEN: 77 °F', compresseur: 'COMPRESSOR', tot: 0.4, pres: 0.7}),
};
export const VERSIONS3 = {fr, en};
/** Pour outils/sons3.py : les bruitages suivent les mêmes instants que l'image. */
export const SONS3_EN = {duree: en.duree, plans: en.plans.map((p) => p.debut), ...S_EN};
