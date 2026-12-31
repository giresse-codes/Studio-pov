import motsEn from '../../../videos/en/6/mots.json';
import motsFr from '../../../videos/6/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant ; vide : pas de repère dans cette langue). */
const REPERES = {
	bord: 'brûlant au', faim: "T'as faim", met: 'Tu mets tes', compte: 'tranquille', bip: '=Bip', b1: 'Première bouchée', langue: '=perds ta', b2: 'Deuxième bouchée', glacon: '=glaçon Un', indigne: '=Un glaçon Vous', serieux: 'Vous êtes',
	quoi: 'Bon Ton', envoie: 'Il envoie', rebond: 'et les ondes elles', croise: 'Y a des', boost: '=boostent', crame: 'là ça', six: 'Et six', annule: "elles s'annulent", rien: 'Là y a', tourne: "C'est pour", joli: 'Pas pour', chaque: 'Il tourne pour', centre: 'Sauf que', avance: 'Il avance', miskine: 'Miskine',
	epais: 'Et en plus', rentrent: '=rentrent', montagne: 'Donc ta', verite: 'la vérité', chance: '=aucune', alors: 'Alors tu', trou: 'Tu fais un', anneau: 'Un anneau', plus: 'Y a plus de milieu',
	congele: "Et si c'est", glace: 'parce que', coin: 'Y a un coin', tout: '=prend tout', decong: 'Du coup', marche: '', arret1: "=s'arrête il repart", repart: '=repart', arret2: "=s'arrête Il laisse", balade: 'Il laisse',
	donc: 'Donc le', remue: 'tu remues', attends: "t'attends", pile: 'Pile une', carre: 'Et là', bon: '=Bon app',
};
export type Cle = keyof typeof REPERES;
const REPERES_EN: Record<Cle, string> = {
	bord: 'lava on the', faim: "You're starving", met: 'Pasta three', compte: '=minutes beep', bip: '=beep', b1: 'First bite', langue: '=tongue is', b2: 'Second bite', glacon: '=ice cube An', indigne: '=An ice cube', serieux: 'Bro how',
	quoi: 'Okay so', envoie: 'shoots out', rebond: 'and they bounce', croise: 'In some spots', boost: '=team up', crame: 'that spot gets', six: 'Two and a half', annule: 'they cancel', rien: 'Nothing', tourne: "That's why the", joli: "It's not for", chaque: "It's dragging", centre: 'Except the', avance: "It's going nowhere", miskine: "It's watching",
	epais: 'And in a big', rentrent: '=only get', montagne: 'So your pasta', verite: 'Honestly it', chance: '=never had', alors: "So here's", trou: 'Make a hole', anneau: 'a ring No', plus: 'No more middle',
	congele: 'And frozen food', glace: 'because ice', coin: 'Then one', tout: '=takes all', decong: 'So defrost', marche: '=on off on', arret1: '=off on off', repart: "=on off It's", arret2: "=off It's", balade: "It's giving",
	donc: 'So make a', remue: 'stir it', attends: 'wait one', pile: 'An actual', carre: 'And now', bon: "=You're welcome",
};
export type Version = {mots: Mot[]; duree: number; question: string[]; reperes: Record<Cle, string>; textes: {ecart: string}};
export const VERSIONS6: Record<'fr' | 'en', Version> = {
	fr: {mots: motsFr, duree: 71.5, question: ['POURQUOI TON PLAT EST', '*BRÛLANT* AU BORD ET', '*GLACÉ* AU MILIEU ?'], reperes: REPERES, textes: {ecart: '6 CM'}},
	en: {mots: motsEn, duree: 73.17, question: ['WHY IS YOUR FOOD', '*LAVA* ON THE EDGE AND', '*FROZEN* IN THE MIDDLE?'], reperes: REPERES_EN, textes: {ecart: '2.5 IN'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	if (!r) return [k, NaN];
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
