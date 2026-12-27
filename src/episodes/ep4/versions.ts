import motsFr from '../../../videos/4/mots.json';
import motsEn from '../../../videos/en/4/mots.json';
import {MACH, RAIL} from '../../objets/Ascenseur';
import type {Mot} from '../../ui/SousTitres';
import {calerSur} from '../calage';
import {creer, FOND, S as S_FR, type Instants, type Jeu} from './scenes';

type V3 = [number, number, number];
/** `suit` : le point visé est attaché à la cabine. */
export type Etiq4 = {texte: string; debut: number; fin: number; x: number; y: number; vise: V3; taille?: number; suit?: boolean};
/** Tout ce qui change d'une langue à l'autre. Les scènes 3D restent communes : elles suivent les instants nommés `S`. */
type Version = {mots: Mot[]; duree: number; jeu: Jeu; question: string[]; etiquettes: Etiq4[]; /** touches de la cabine */ boutons?: string[]};

const etiquettes = (S: Instants, m: {cables: string; rails: string; machoires: string; stop: string; amortisseurs: string}): Etiq4[] => [
	{texte: m.cables, debut: S.quatre + 0.68, fin: S.huit + 0.70, x: 800, y: 420, vise: [2, 36, 0], suit: true, taille: 70},
	{texte: m.rails, debut: S.rails + 0.55, fin: S.acier - 0.1, x: 850, y: 560, vise: [8.6, 31, 0]},
	{texte: m.machoires, debut: S.machoires + 0.95, fin: S.pretes - 0.1, x: 700, y: 1520, vise: [RAIL, MACH, 0], suit: true},
	{texte: m.stop, debut: S.stop - 0.05, fin: S.personne - 0.1, x: 290, y: 420, vise: [RAIL, MACH + 0.6, -0.8], taille: 110, suit: true},
	{texte: m.amortisseurs, debut: S.amort + 0.75, fin: S.course - 0.1, x: 560, y: 1480, vise: [-3.8, FOND + 4, 1.6]},
];
const fr: Version = {
	mots: motsFr, duree: 62.8, jeu: creer(S_FR), question: ['POURQUOI TU *NE TOMBES PAS*', 'QUAND LE CÂBLE DE', "L'ASCENSEUR *CASSE* ?"],
	etiquettes: etiquettes(S_FR, {cables: '6 CÂBLES', rails: 'RAILS', machoires: 'MÂCHOIRES', stop: 'STOP', amortisseurs: 'AMORTISSEURS'}),
};

/* ---------- anglais : la même action que chaque instant français, sur la phrase équivalente ---------- */
const {quand, avant} = calerSur(motsEn);
export const S_EN: Instants = {
	fil: avant('If you were'), films: avant('like in the'), lache: avant('One snap and'), fini: quand('over.'), plusieurs: quand('So they use') - 0.3, quatre: quand('Usually four') - 0.25, huit: quand('eight.') - 0.05, suffit: avant('one is enough'),
	controle: avant('They get inspected'), change: avant('and replaced'), tous: avant('Okay. But what'), cassent: quand('all snap?') + 0.05,
	rails: avant('Your car is'), acier: avant('steel rails.'), machoires: avant('And under the'), pretes: avant('to bite.'), comment: avant('But how do'), roue: avant("Up top, there's"), vitesse: avant('spinning at exactly'), reliee: avant('tied to you'),
	trop: avant('Go too fast,'), bloque: quand('locks.'), tire: avant('The rope yanks.'), serrent: avant('And the jaws'), stop: quand('Stop!'), personne: avant('Nobody pressed'), propre: avant('Your own speed'), declenche: quand('pulled the brake.'),
	otis: avant('A guy named'), york: avant('in New York'), monte: avant('He stood on'), foule: avant('over a crowd,'), couper: avant('and had the'), corde: quand('cut.'), reste: avant('He just stayed'),
	bas: quand('And if the') - 0.3, loin: avant('too low,'), amort: avant('down to the'), course: avant('soften the last'),
	donc: avant('So the cable'), coince: avant("You're stuck between"), danger: avant('The real danger'), voisin: avant('the guy next'), veut: quand('who wants'),
};
const en: Version = {
	mots: motsEn, duree: 59.95, jeu: creer(S_EN), question: ["WHY *DON'T YOU FALL*", 'WHEN THE ELEVATOR', '*CABLE SNAPS*?'], boutons: ['5', '6', '3', '4', '1', '2', 'L', 'B'],
	etiquettes: etiquettes(S_EN, {cables: '6 CABLES', rails: 'RAILS', machoires: 'JAWS', stop: 'STOP', amortisseurs: 'BUFFERS'}),
};
export const VERSIONS4 = {fr, en};
/** Pour outils/sons4.py : les bruitages suivent les mêmes instants que l'image. */
export const SONS4_EN = {duree: en.duree, plans: en.jeu.PLANS.map((p) => p.debut), ...S_EN};
