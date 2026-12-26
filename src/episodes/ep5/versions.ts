import motsFr from '../../../videos/5/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant). */
const REPERES = {
	simple: 'Si un hublot', haut: 'Là-haut', gonfle: 'Alors on gonfle', ballon: 'Comme un ballon', metres: 'à dix mille', pousse: 'Et tout cet', sortir: 'pour sortir', fissure: 'Une fissure', rien: '=plus rien', trois: 'Alors on met', dehors: 'Celle de dehors', milieu: 'Celle du milieu', touches: 'Et celle que', front: 'Surtout de', dors: '=dors',
	ensemble: 'Mais si les', fatiguent: 'elles se fatiguent', fatiguee: 'Et une remplaçante', sert: '=rien Alors', perce: 'Alors on perce', trou: '=petit trou', passe: "L'air passe", pression: 'la pression devient', repose: 'et elle se', lache: 'Mais si la vitre', casse: '=lâche', enfuir: "l'air va", oui: 'Oui', petit: 'Il est si', relais: 'Et la remplaçante', prend: '=prend',
	souci: 'Dernier souci', moins: '=moins cinquante', humidite: "L'humidité", givre: 'ferait du', echappe: "Alors elle s'échappe", aussi: 'elle aussi', nuages: 'Voilà pourquoi', glace: 'et pas de', vol: 'À ton prochain', bas: 'regarde en', toucher: 'Tu ne pourras', derriere: 'il est derrière', rien2: 'Un trou de', expres: 'percé exprès',
};
export type Cle = keyof typeof REPERES;
export type Version = {mots: Mot[]; duree: number; question: string[]; reperes: Record<Cle, string>; textes: {metres: string; repos: string; froid: string}};
export const VERSIONS5: Record<'fr', Version> = {
	fr: {mots: motsFr, duree: 76.1, question: ['POURQUOI IL Y A', '*UN TROU* DANS LE', "HUBLOT DE L'AVION ?"], reperes: REPERES, textes: {metres: '10 000 M', repos: 'AU REPOS', froid: '-50 °C'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
