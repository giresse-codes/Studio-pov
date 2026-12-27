import motsFr from '../../../videos/7/mots.json';
import type {Mot} from '../../ui/SousTitres';

/** Chaque langue apporte sa voix, ses textes et ses repères ; la scène 3D est la même. Un repère = les premiers mots d'un plan ('=' : pile sur le mot, sinon 0,12 s avant). */
const REPERES = {
	nez: "sent l'égout", droit: 'Si tu relies', pose: '=tout droit', descend: "l'eau descend très", remonte: "Mais l'odeur elle", nez2: 'Directement dans', croix: '=nez Alors',
	plie: 'Alors on plie', plie2: '=plie le', coule: 'À chaque fois', reste1: '=reste un peu', bouchon: 'Ce bouchon', gaz: 'mais pas les', siphon: "=C'est le siphon", coude: 'Ce coude', erreur: '=une erreur',
	grosse: 'Mais quand une', coup: "descend d'un", aspire: 'elle aspire', vide: 'Et elle peut', slurp: '=vider ton',
	ajoute: 'Alors on ajoute', toit: "jusqu'au toit", air: 'faire entrer', ventil: "C'est la ventilation", glou: 'Et si ton évier', bulle: '=glouglou', manque: "c'est souvent",
	ennemi: 'Mais il reste', evap: "L'évaporation", pars: 'Tu pars', personne: "personne n'ouvre", disparait: 'et le bouchon', goutte: '=goutte après', goutte2: '=goutte La', porte: 'La porte est', bienvenue: 'Bienvenue chez',
	rentrant: 'Alors en rentrant', demonter: '=démonter', couler: 'Tu fais couler', minute: 'une minute', lavabo: '=Lavabo douche', douche: '=douche évier', evier: '=évier du fond', revient: 'Le bouchon revient', va: "l'odeur s'en", valise: "=s'en va", reste: 'Et si elle', appelle: "là t'appelles", fuite: '=la fuite',
};
export type Cle = keyof typeof REPERES;
export type Version = {mots: Mot[]; duree: number; question: string[]; reperes: Record<Cle, string>; textes: {siphon: string; ventil: string; minute: string}};
export const VERSIONS7: Record<'fr', Version> = {
	fr: {mots: motsFr, duree: 65.3, question: ['POURQUOI TA SALLE DE BAIN', "*SENT L'ÉGOUT* QUAND TU", 'RENTRES DE VACANCES ?'], reperes: REPERES, textes: {siphon: 'SIPHON', ventil: 'VENTILATION', minute: '1 MIN'}},
};
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…«»\u00a0 ]/g, '');
export const instants = (v: Version) => Object.fromEntries(Object.entries(v.reperes).map(([k, r]) => {
	const pile = r.startsWith('='), q = r.replace('=', '').split(' ').map(net), i = v.mots.findIndex((_, j) => q.every((w, n) => net(v.mots[j + n]?.m ?? '') === w));
	if (i < 0) throw new Error(`« ${r} » absent de la voix`); return [k, v.mots[i].t - (pile ? 0 : 0.12)];
})) as Record<Cle, number>;
