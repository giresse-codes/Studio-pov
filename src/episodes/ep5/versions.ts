import motsFr from '../../../videos/5/mots.json';
import motsEn from '../../../videos/en/5/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant). */
const REPERES = {
	simple: 'Si un hublot', haut: 'Là-haut', gonfle: 'Alors on gonfle', ballon: 'Comme un ballon', metres: 'à dix mille', pousse: 'Et tout cet', sortir: 'pour sortir', fissure: 'Une fissure', rien: '=plus rien', trois: 'Alors on met', dehors: 'Celle de dehors', milieu: 'Celle du milieu', touches: 'Et celle que', front: 'Surtout de', dors: '=dors',
	ensemble: 'Mais si les', fatiguent: 'elles se fatiguent', fatiguee: 'Et une remplaçante', sert: '=rien Alors', perce: 'Alors on perce', trou: '=petit trou', passe: "L'air passe", pression: 'la pression devient', repose: 'et elle se', lache: 'Mais si la vitre', casse: '=lâche', enfuir: "l'air va", oui: 'Oui', petit: 'Il est si', relais: 'Et la remplaçante', prend: '=prend',
	souci: 'Dernier souci', moins: '=moins cinquante', humidite: "L'humidité", givre: 'ferait du', echappe: "Alors elle s'échappe", aussi: 'elle aussi', nuages: 'Voilà pourquoi', glace: 'et pas de', vol: 'À ton prochain', bas: 'regarde en', toucher: 'Tu ne pourras', derriere: 'il est derrière', rien2: 'Un trou de', expres: 'percé exprès',
};
export type Cle = keyof typeof REPERES;
/** Un repère vide = plan absent de cette langue. `accroche` : le repère où la question s'efface et où les sous-titres commencent. */
export type Version = {mots: Mot[]; duree: number; question: string[]; accroche: Cle; reperes: Record<Cle, string>; textes: {metres: string; repos: string; froid: string}};
/** Anglais : l'altitude et le doigt sur la vitre passent dans l'accroche ; il n'y a pas de phrase pour « derrière la première vitre ». */
const REPERES_EN: Record<Cle, string> = {
	metres: 'At thirty-five', toucher: 'And someone drilled', simple: 'Picture just', haut: 'Up there', gonfle: 'so they pump', ballon: 'like a balloon', pousse: 'And all that', sortir: 'trying to', fissure: 'One crack', rien: '=nothing behind', trois: 'So there are', dehors: 'The outer one', milieu: 'The middle one', touches: 'And the one you', front: 'Mostly from', dors: '=fall asleep',
	ensemble: 'But if the first', fatiguent: 'they both wear', fatiguee: 'And a tired', sert: '=useless', perce: 'So they drill', trou: '=tiny hole', passe: 'Air slips', pression: 'the pressure is', repose: 'and the backup gets', lache: 'But wait', casse: '=breaks', enfuir: "doesn't the air", oui: 'A little', petit: 'The hole is so', relais: 'And the backup takes', prend: '=takes over',
	souci: 'One more thing', moins: '=sixty below', humidite: 'Any moisture', givre: 'would turn', echappe: 'So it leaves', aussi: 'right through', nuages: "That's why", glace: 'and not ice', vol: 'Next flight', bas: 'look low', derriere: '', rien2: 'A tiny little', expres: 'and somebody',
};
export const VERSIONS5: Record<'fr' | 'en', Version> = {
	fr: {mots: motsFr, duree: 76.1, question: ['POURQUOI IL Y A', '*UN TROU* DANS LE', "HUBLOT DE L'AVION ?"], accroche: 'simple', reperes: REPERES, textes: {metres: '10 000 M', repos: 'AU REPOS', froid: '-50 °C'}},
	en: {mots: motsEn, duree: 76.7, question: ['WHY IS THERE', '*A HOLE* IN YOUR', '*AIRPLANE WINDOW*?'], accroche: 'metres', reperes: REPERES_EN, textes: {metres: '35,000 FT', repos: 'RESTING', froid: '-60 °F'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	if (!r) return [k, Infinity];
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
