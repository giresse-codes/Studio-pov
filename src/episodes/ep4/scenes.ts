import mots from '../../../videos/4/mots.json';
import type {Plan, Vue} from '../../camera/camera';
import {saisir, type Pose4} from '../../objets/Perso4';
import {BARRE} from '../../objets/Ascenseur';

type V3 = [number, number, number];
const net = (s: string) => s.toLowerCase().replace(/[.,!?:…\u00a0 ]/g, '');
/** Instant où la voix prononce `texte` : les scènes suivent automatiquement la voix. */
export const quand = (texte: string) => { const q = texte.split(' ').map(net), i = mots.findIndex((_, k) => q.every((w, j) => net(mots[k + j]?.m ?? '') === w)); if (i < 0) throw new Error(`« ${texte} » absent de la voix`); return mots[i].t; };
const avant = (texte: string) => quand(texte) - 0.12;
export const S = {fil: avant('Si ta cabine'), plusieurs: avant('Alors on en met'), suffit: avant('un seul suffit'), tous: avant('Mais imagine'), rails: avant('Alors ta cabine'), machoires: avant('Et sous le'), comment: avant('Mais comment elles'), roue: avant('En haut, une'), bloque: avant('elle se bloque'), tire: avant('La cordelette tire'), serrent: avant('Et les mâchoires'), stop: quand('Stop'), otis: avant('Ce frein, Elisha'), bas: avant('Mais il peut'), amort: avant('Alors au fond'), donc: avant('Donc le câble'), coince: avant('tu restes'), voisin: avant('Le vrai danger')};

const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0, o: Partial<Plan> & {fov1?: number; net1?: number} = {}): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, o.fov1 ?? fov, o.net1 ?? nettete, flou), ...o});
export const PLANS: Plan[] = [
	plan(0, [7.5, 47, 47], [0, 21.5, 0], [6.5, 44, 45], [0, 19.5, 0], 46, 44, 0.2),
	plan(S.rails, [14, 22, 132], [0, 3.5, 0], [9, 17, 126], [0, 3, 0], 38, 126, 0.05, {coupe: [0, -1]}),
	plan(S.serrent, [-2.4, -7.0, 3.6], [8.4, -5.0, 0], [-1.6, -6.8, 3.2], [8.4, -4.9, 0], 36, 11.0, 0.2, {coupe: [1, 0]}),
	plan(S.donc, [0.5, 15.9, 29.5], [-0.1, 14.0, 0], [0.1, 15.9, 28], [-0.1, 14.2, 0], 42, 27.5, 0.25, {coupe: [0, 1]}),
];
export type Etat = {serre: number; etincelles?: number; rompu?: boolean; heros: {position: V3; tour: number; pose: Pose4; tete: 'heros-peur' | 'heros-calme'; regard: [number, number]}; voisin?: {position: V3; tour: number; pose: Pose4; regard: [number, number]}};
const borne = (x: number) => Math.max(0, Math.min(1, x));
export const etat = (t: number): Etat => {
	const accroche: Pose4 = {tete: [0.42, 0.10, 0.06], penche: [0, 0, 0], gauche: saisir(-1, -BARRE.x * 10, BARRE.y * 10), droite: saisir(1, BARRE.x * 10, BARRE.y * 10)};
	const peur: Etat['heros'] = {position: [0, 0, 0.6], tour: Math.PI, pose: accroche, tete: 'heros-peur', regard: [0, 0.25]};
	if (t < S.rails) return {serre: 0, rompu: true, heros: peur};
	if (t < S.serrent) return {serre: 0, heros: {...peur, pose: {...accroche, tete: [0.05, 0.15, 0]}, regard: [0.1, -0.35]}};
	if (t < S.donc) return {serre: borne((t - S.serrent - 0.25) / 0.2), etincelles: t - S.serrent - 0.35, heros: peur};
	return {serre: 1, heros: {position: [-2.9, 0, 0.9], tour: Math.PI - 0.10, tete: 'heros-calme', regard: [0, 0.09], pose: {tete: [0.03, 0.05, 0.03], gauche: {epaule: [0.05, 0, 0.10], coude: [0.22, 0, 0]}, droite: {epaule: [0.02, 0, 0.12], coude: [0.25, 0, 0]}}},
		voisin: {position: [3.1, 0, -0.6], tour: Math.PI - 0.42, regard: [-0.25, 0.05], pose: {tete: [0.02, -0.34, -0.07], droite: {epaule: [0.28, 0, 0.10], coude: [1.95 + 0.12 * Math.sin(t * 7), 0.25, 0]}, gauche: {epaule: [0.05, 0, 0.12], coude: [0.4, 0, 0]}}}};
};
