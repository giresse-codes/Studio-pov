import motsFr from '../../../videos/6/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant). */
const REPERES = {
	bord: 'brûlant au', faim: "T'as faim", met: 'Tu mets tes', compte: 'tranquille', bip: '=Bip', b1: 'Première bouchée', langue: '=perds ta', b2: 'Deuxième bouchée', glacon: '=glaçon Un', indigne: '=Un glaçon Vous', serieux: 'Vous êtes',
	quoi: 'Bon Ton', envoie: 'Il envoie', rebond: 'et les ondes elles', croise: 'Y a des', boost: '=boostent', crame: 'là ça', six: 'Et six', annule: "elles s'annulent", rien: 'Là y a', tourne: "C'est pour", joli: 'Pas pour', chaque: 'Il tourne pour', centre: 'Sauf que', avance: 'Il avance', miskine: 'Miskine',
	epais: 'Et en plus', rentrent: '=rentrent', montagne: 'Donc ta', verite: 'la vérité', chance: '=aucune', alors: 'Alors tu', trou: 'Tu fais un', anneau: 'Un anneau', plus: 'Y a plus de milieu',
	congele: "Et si c'est", glace: 'parce que', coin: 'Y a un coin', tout: '=prend tout', decong: 'Du coup', arret1: "=s'arrête il repart", repart: '=repart', arret2: "=s'arrête Il laisse", balade: 'Il laisse',
	donc: 'Donc le', remue: 'tu remues', attends: "t'attends", pile: 'Pile une', carre: 'Et là', bon: '=Bon app',
};
export type Cle = keyof typeof REPERES;
export type Version = {mots: Mot[]; duree: number; question: string[]; reperes: Record<Cle, string>; textes: {ecart: string}};
export const VERSIONS6: Record<'fr', Version> = {
	fr: {mots: motsFr, duree: 71.5, question: ['POURQUOI TON PLAT EST', '*BRÛLANT* AU BORD ET', '*GLACÉ* AU MILIEU ?'], reperes: REPERES, textes: {ecart: '6 CM'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
