import motsFr from '../../../videos/8/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant). */
const REPERES = {
	macro: "entre dans ta", tourne0: "mais ne l'ouvre", fronce: "=l'ouvre pas",
	trou: 'Si une serrure', verrou: 'avec un verrou', metal: "N'importe quel bout", tournevis: 'Même un tournevis',
	cylindre: 'Alors on place', tourne1: 'qui tourne dans', bloc: '=bloc qui', cloue: 'Et on les', tiges: 'petites tiges', goupilles: 'Ce sont les', traversent: "Tant qu'elles", rien: 'rien ne tourne', tacle: 'Mais là même', ouvrir: '=ouvrir Alors',
	coupe: 'Alors on coupe', coupe2: '=coupe chaque', deux: '=deux Si', arrive: 'Si la coupure', limite: '=limite entre', libre: 'le passage est', toutes: 'Mais il faut', alignent: "=s'alignent",
	dents: "C'est le travail", creux: 'Chaque creux', hauteur: 'juste à la', clics: 'Clic clic', tourne: 'Et ça tourne', tourne2: '=ça tourne',
	voisin: 'Avec la clé', quatre: '=quatre goupilles', cinq: 'Il suffit que', haute: '=trop haute', bloque: 'et tout reste', bute: 'Le cylindre bute', pene: 'le verrou ne',
	goup5: 'Cinq goupilles', six: 'six hauteurs', mur: 'ça fait déjà', mille: '=sept mille', serieuse: 'Et les serrures', cotes: '=ajoutent des',
	retire: 'Mais dès que', retire2: '=retires la', ressorts: 'Alors des ressorts', poussent: '=repoussent', claque: 'La porte claque', claque2: '=claque', palier: 'Et le voisin', lui: '=lui reste',
};
export type Cle = keyof typeof REPERES;
export type Version = {mots: Mot[]; duree: number; question: string[]; reperes: Record<Cle, string>; textes: {cylindre: string; bloc: string; goupilles: string; nombre: string}};
export const VERSIONS8: Record<'fr', Version> = {
	fr: {mots: motsFr, duree: 72.2, question: ['POURQUOI LA CLÉ DU VOISIN', '*ENTRE DANS TA SERRURE*,', "MAIS NE L'OUVRE PAS ?"], reperes: REPERES, textes: {cylindre: 'CYLINDRE', bloc: 'BLOC', goupilles: 'GOUPILLES', nombre: '7 776'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…«»\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
