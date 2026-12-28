import * as THREE from 'three';
import type {Plan, Vue} from '../../camera/camera';
import type {V3} from '../../objets/Hublot';
import type {Membre, Pose4} from '../../objets/Perso4';
import type {NomTete} from './ressources';
import type {Cle} from './versions';

export const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const u = borne(x); return u * u * (3 - 2 * u); }, rampe = (t: number, a: number, d: number) => borne((t - a) / d);
/** Lieux : macro (près du trou), cabine, coupe (hublot tranché), dehors (hublot vu de l'air), section (fuselage tranché), avion. */
export type Lieu = 'macro' | 'cabine' | 'coupe' | 'dehors' | 'section' | 'avion';
export type Plan5 = Plan & {nom: string; lieu: Lieu; soleil?: [V3, number]};
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
/** Dans l'ordre de la voix ; un plan sans repère dans cette langue est retiré. */
export const plans = (S: Record<Cle, number>): Plan5[] => tous(S).filter((q) => q.debut < Infinity).sort((a, b) => a.debut - b.debut);
const tous = (S: Record<Cle, number>): Plan5[] => {
	const p = (nom: string, lieu: Lieu, debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov: number, flou = 0, o: Partial<Plan5> & {net?: number} = {}): Plan5 => { const d = (a: V3, b: V3) => o.net ?? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return {nom, lieu, debut, de: vu(p0, c0, fov, d(p0, c0), flou), a: vu(p1, c1, fov, d(p1, c1), flou), ...o}; };
	const D: [number, number] = [1, 0], G: [number, number] = [-1, 0], B: [number, number] = [0, -1], H: [number, number] = [0, 1];
	return [
		p('trou', 'macro', 0, [0.55, -14.0, -1.35], [0.02, -14.44, -4.2], [0.30, -14.1, -1.75], [0.02, -14.42, -4.2], 34, 0.32),
		p('surprise', 'cabine', 1.22, [-46, 8, 74], [10, -1, 17], [-42, 7, 71], [10, -1, 17], 56, 0.12, {pose: 2}),
		p('simple', 'coupe', S.simple, [62, 10, 6], [0, 0, -6], [56, 7, 2], [0, 0, -5], 46, 0.10, {coupe: D}),
		p('haut', 'avion', S.haut, [-520, 100, -400], [-34, -4, 0], [-470, 85, -410], [-28, -4, 0], 46, 0, {coupe: H}),
		p('gonfle', 'section', S.gonfle, [500, 60, 160], [0, -12, 178], [460, 45, 168], [0, -14, 180], 50, 0, {coupe: B}),
		p('ballon', 'cabine', S.ballon, [-62, 10, 52], [6, -1, 30], [-58, 9, 50], [4, -1, 30], 46, 0.12, {coupe: G}),
		p('metres', 'avion', S.metres, [-460, -28, -230], [-60, 6, 0], [-430, -34, -250], [-52, 6, 0], 50, 0, {coupe: D}),
		p('pousse', 'coupe', S.pousse, [54, 4, 14], [0, -1, -3], [50, 2, 8], [0, 0, -5], 44, 0.10, {coupe: B}),
		p('sortir', 'dehors', S.sortir, [-26, -20, -48], [0, 0, -8], [-22, -18, -44], [0, 0, -8], 46, 0.08, {coupe: G}),
		p('fissure', 'dehors', S.fissure, [24, 6, -58], [0, -1, -9], [36, 4, -70], [0, -2, -18], 46, 0.05),
		p('trois', 'coupe', S.trois, [60, 14, 26], [0, 0, -4], [54, 10, 20], [0, 0, -4], 46, 0.08, {coupe: D}),
		p('dehors', 'coupe', S.dehors, [40, -4, -46], [0, 0, -7], [37, -3, -40], [0, 0, -7], 48, 0.10, {coupe: G}),
		p('milieu', 'coupe', S.milieu, [44, 5, 24], [0, 1, -5], [38, 4, 20], [0, 1, -5], 46, 0.14),
		p('touches', 'coupe', S.touches, [38, 5, 26], [0, 0, 0], [33, 4, 22], [0, 0, -1], 46, 0.14, {coupe: B}),
		p('front', 'dehors', S.front, [-10, 3, -46], [0, 1.5, 0], [-7, 2.5, -40], [0, 1.0, 0], 44, 0.10, {coupe: D, net: 45}),
		p('ensemble', 'coupe', S.ensemble, [54, 0, 6], [0, 0, -5], [48, 0, 4], [0, 0, -5], 46, 0.08, {coupe: G}),
		p('fatiguent', 'coupe', S.fatiguent, [25, 8, 4], [0, 3, -7], [22, 7, 3], [0, 3, -7], 46, 0.16),
		p('fatiguee', 'coupe', S.fatiguee, [48, 10, 24], [0, 0, -4.5], [44, 8, 22], [0, 0, -4.5], 46, 0.10, {coupe: D}),
		p('perce', 'macro', S.perce, [6.5, -11.5, 5.0], [0, -14.4, -3.6], [5.0, -12.2, 3.4], [0, -14.45, -3.8], 44, 0.22, {coupe: B}),
		p('passe', 'macro', S.passe, [0, -14.42, 3.0], [0, -14.5, -5], [0, -14.5, -7.0], [0, -14.5, -14], 62, 0.02, {coupe: H, net: 4}),
		p('pression', 'coupe', S.pression, [46, -4, 2], [0, -3, -4.5], [42, -4, 2], [0, -3, -4.5], 46, 0.10, {coupe: G}),
		p('repose', 'coupe', S.repose, [44, 8, 24], [0, 0, -4.5], [40, 6, 20], [0, 0, -4.5], 48, 0.10),
		p('lache', 'dehors', S.lache, [-34, 9, -62], [0, 0, -10], [-29, 6, -54], [0, -1, -10], 46, 0.10, {coupe: D}),
		p('enfuir', 'coupe', S.enfuir, [23, -10, 5], [0, -13, -5], [20, -11, 4], [0, -13.4, -5.4], 46, 0.18, {coupe: B}),
		p('oui', 'macro', S.oui, [3.6, -13.0, -0.9], [0, -14.4, -5.0], [3.0, -13.3, -1.2], [0, -14.4, -5.0], 46, 0.24, {coupe: G}),
		p('petit', 'cabine', S.petit, [-100, 22, 138], [18, -18, 53], [-94, 19, 130], [20, -18, 53], 52, 0.04, {coupe: H}),
		p('relais', 'coupe', S.relais, [48, 6, 22], [0, 0, -5], [40, 3, 13], [0, 0, -5], 48, 0.10, {coupe: D}),
		p('souci', 'dehors', S.souci, [24, 8, -50], [0, 0, -8], [18, 5, -43], [0, 0, -8], 46, 0.06, {coupe: G}),
		p('humidite', 'coupe', S.humidite, [21, 0, 2], [0, -3, -6.5], [18, -2, 1], [0, -4, -6.5], 46, 0.20, {coupe: D}),
		p('givre', 'cabine', S.givre, [5, 1, 50], [0, 0, -4], [3, 0, 44], [0, 0, -4], 48, 0.06, {coupe: B}),
		p('echappe', 'coupe', S.echappe, [17, -10, 3], [0, -13.6, -4.6], [15, -11, 4], [0, -13.8, -4.2], 46, 0.20, {coupe: G}),
		p('aussi', 'cabine', S.aussi, [-3, -2, 40], [0, -3, -4], [-4, -3, 37], [0, -3, -4], 48, 0.08, {coupe: H}),
		p('nuages', 'cabine', S.nuages, [-9, 6, 46], [0, 1, -8], [-5, 4, 38], [0, 1, -8], 48, 0.04),
		p('glace', 'cabine', S.glace, [-38, 6, 66], [10, 0, 16.5], [-34, 5, 62], [10, 0, 16.5], 58, 0.14, {coupe: D}),
		p('vol', 'avion', S.vol, [-430, 270, -470], [-28, -6, 0], [-370, 255, -490], [-22, -6, 0], 46, 0, {coupe: H}),
		p('bas', 'cabine', S.bas, [2, 8, 42], [0, 3, -4], [1.2, -12.4, 9], [0, -14.4, -4.4], 46, 0.10, {coupe: B, pose: 2.4}),
		p('toucher', 'dehors', S.toucher, [1.9, -13.2, -7.9], [0.1, -14.0, 0], [1.3, -13.4, -7.8], [0.1, -14.0, 0], 58, 0.14, {coupe: G, net: 4.6}),
		p('derriere', 'coupe', S.derriere, [21, -10, 9], [0, -13.4, -1.0], [18, -11, 7], [0, -13.6, -1.6], 46, 0.18, {coupe: D}),
		p('rien2', 'macro', S.rien2, [0.55, -14.0, -1.35], [0.02, -14.44, -4.2], [0.30, -14.1, -1.55], [0.02, -14.42, -4.2], 34, 0.32, {coupe: B}),
		p('fin', 'cabine', S.expres, [-46, 8, 74], [10, -1, 17], [-43, 7.4, 72], [10, -1, 17], 56, 0.12),
	];
};
/* ---- le passager : on place sa tête, le corps suit */
export type Corps5 = {tete: NomTete; position: V3; tour: number; pose: Pose4; regard?: [number, number]};
const repos = (ecart = 0): {gauche: Membre; droite: Membre} => ({gauche: {epaule: [0.42, 0, 0.10 + ecart], coude: [1.02, 0, -0.1]}, droite: {epaule: [0.42, 0, 0.10 + ecart], coude: [1.02, 0, -0.1]}});
export const corps = (tete: NomTete, centre: V3, tour: number, penche: V3, rot: V3, regard?: [number, number], bras = repos()): Corps5 => {
	const E = (r: V3) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), h = new THREE.Vector3(0, 15.4, -3.2).applyQuaternion(E(rot)).add(new THREE.Vector3(0, 145, 1.5)).applyQuaternion(E(penche)).applyQuaternion(E([0, tour, 0]));
	return {tete, position: [centre[0] - h.x, centre[1] - h.y, centre[2] - h.z], tour, pose: {...bras, tete: rot, penche}, regard};
};
/** Le héros dans chaque plan (repère : centre du hublot). */
export const heros = (nom: string, a: number, t: number): Corps5 | null => {
	const r = 0.012 * Math.sin(t * 1.7);
	switch (nom) {
		case 'surprise': { const k = doux(a / 0.18); return corps('ecarquille', [12 + 5 * k, 2 + r * 8, 21 + 2 * k], 0.95, [-0.10 + 0.05 * k, 0, 0], [-0.08, 0.32 + r, 0.04], [0.30, -0.20]); }
		case 'ballon': return corps('ecarquille', [18, 1, 31], 1.35, [0, 0, 0], [0.05, 0.1 + r, 0], [0.05, -0.12]);
		case 'toucher': return corps('calme', [3, -5, 36], 0.12, [-0.05, 0, 0], [-0.08, 0, 0], [0, -0.25]);
		case 'front': { const g = 0.7 * doux((a - 0.9) / 0.9); return corps('dort', [0.8, 1.6 - g, 9.4 + r * 4], 0.30, [-0.14, 0, 0], [-0.16 - 0.03 * g, -0.16, 0.16 + 0.05 * g]); }
		case 'petit': return corps('calme', [20, 5 + r * 6, 32], 1.35, [0, 0, 0], [0.02, 0.25 + 0.1 * Math.sin(a * 0.8), 0], [0, -0.05]);
		case 'glace': return corps('sourire', [17, 2 + r * 8, 25], 0.95, [-0.06, 0, 0], [0.02, 0.22 + r, -0.03], [0.26, 0.02]);
		case 'fin': return corps('sourire', [17, 2 + r * 8, 23], 0.95, [-0.06, 0, 0], [0.0, 0.18 * doux(a / 0.3), 0.04], [0.12 - 0.5 * doux(a / 0.25), 0.04]);
		case 'section': return corps('calme', [20, 5, 32], 1.5708, [0, 0, 0], [0, 0, 0]);
		default: return null;
	}
};
