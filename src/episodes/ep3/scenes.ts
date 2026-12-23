import type {Plan, Vue} from '../../camera/camera';
import type {PoseHumain} from '../../objets/Humain';

type V3 = [number, number, number];
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0, o: Partial<Plan> = {}): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, fov, nettete, flou), ...o});
/** Place du frigo contre le mur du fond (le dos reste à 1,2 unité du mur). */
export const PLACE: V3 = [0, 0, -2.6];

/** Pour l'instant, les 4 scènes des images à valider : 1, 4, 7 et 13. */
export const PLANS: Plan[] = [
	plan(0, [1.25, 13.75, -4.35], [0.0, 13.95, 3], [1.15, 13.8, -4.2], [0.0, 14.0, 3], 74, 6.4, 0.4),
	plan(13.6, [3.0, 14.5, 38.5], [0.3, 10.4, 9], [2.0, 13.8, 37.5], [0.3, 10.4, 9], 56, 28, 0.12),
	plan(32.7, [1.6, 10.9, 3.0], [-0.55, 9.65, -4], [1.3, 10.8, 2.7], [-0.55, 9.65, -4], 45, 5.6, 0.35),
	plan(70.8, [0, 66, 9.5], [0, 0, 7.4], [0, 64, 9.5], [0, 0, 7.4], 38, 60, 0),
];
export type Etat = {porte: number; lampe?: number; eclate: number; coupe: boolean; frigo: {position: V3; tour: number}; perso?: {position: V3; tour: number; pose: PoseHumain}; vapeur?: number; contreJour?: number; yaourts?: boolean; ronde?: boolean; table: boolean; ouvert?: boolean};
export const etat = (t: number): Etat => {
	const e: Etat = {porte: 0, eclate: 0, coupe: false, frigo: {position: PLACE, tour: 0}, table: true}, resp = Math.sin(t * 1.5);
	if (t < 13.6) return {...e, porte: 1, vapeur: 1, contreJour: 0.6, lampe: 0.5, perso: {position: [0.0, -0.1, 2.5], tour: 0, pose: {tete: [0.16 + 0.02 * resp, 0.10, 0.07], gauche: {epaule: [0.35, 0, 0.62], coude: [1.35, 0.3, 0.1]}, droite: {epaule: [0.30, 0, 0.70], coude: [1.45, 0.3, 0.1]}}}};
	if (t < 32.7) return {...e, eclate: 1, frigo: {position: [0, 0, 10], tour: -2.72}, table: false, ouvert: true};
	if (t < 70.8) return {...e, porte: 1, coupe: true, yaourts: true};
	return {...e, porte: 1, ronde: true, perso: {position: [6.2, 0, 12.5], tour: 0.5, pose: {tete: [0.2, 0, 0], gauche: {epaule: [0.5, 0, 0.3], coude: [1.6, 0, 0]}, droite: {epaule: [0.2, 0, 0.2], coude: [0.3, 0, 0]}}}};
};
