import * as THREE from 'three';
import type {Plan, Vue} from '../../camera/camera';
import {E1} from '../../lieux/Maison';
import type {V3} from '../../lieux/SalleDeBain';
import type {Pose4} from '../../objets/Perso4';
import {bras, LIBRE} from '../../objets/Pose';
import type {NomTete} from './ressources';
import type {Cle} from './versions';

export const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const u = borne(x); return u * u * (3 - 2 * u); }, rebond = (u: number) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(9 * u);
/** bain : la pièce ; coupe : sol tranché, tuyau ouvert ; maison : coupe + étages ; toit (en dm) ; evier : cuisine ; buanderie : évier du fond. */
export type Lieu = 'bain' | 'coupe' | 'maison' | 'toit' | 'evier' | 'buanderie';
export type Plan7 = Plan & {nom: string; lieu: Lieu};
export type Zs = Record<Cle, number>;
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
export const plans = (S: Zs): Plan7[] => {
	const p = (nom: string, lieu: Lieu, debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov: number, flou = 0, o: Partial<Plan7> = {}): Plan7 => { const d = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return {nom, lieu, debut, de: vu(p0, c0, fov, d(p0, c0), flou), a: vu(p1, c1, fov, d(p1, c1), flou), ...o}; };
	const D: [number, number] = [1, 0], G: [number, number] = [-1, 0], B: [number, number] = [0, -1], Ht: [number, number] = [0, 1];
	return [
		p('entree', 'bain', 0, [62, 124, 195], [-98, 126, 155], [52, 126, 191], [-98, 127, 155], 58, 0.03),
		p('nez', 'bain', S.nez, [-34, 156, 180], [-92, 162, 160], [-40, 156, 176], [-92, 161.5, 160], 40, 0.10),
		p('droit', 'coupe', S.droit, [46, 74, 216], [24, 34, 12], [38, 68, 196], [20, 34, 12], 50, 0.03, {coupe: B}),
		p('descend', 'coupe', S.descend, [34, 92, 150], [12, 58, 20], [30, 40, 128], [12, 16, 20], 50, 0.04),
		p('remonte', 'coupe', S.remonte, [-26, 40, 112], [6, 34, 20], [-30, 116, 104], [2, 98, 22], 50, 0.05),
		p('nez2', 'bain', S.nez2, [16, 122, 6], [-1, 146, 62], [12, 126, 10], [0, 147, 62], 48, 0.10, {coupe: Ht}),
		p('plie', 'coupe', S.plie, [34, 66, 124], [15, 45, 22], [22, 58, 112], [15, 46, 22], 50, 0.04, {coupe: D}),
		p('coule', 'coupe', S.coule, [-22, 96, 100], [6, 66, 22], [2, 60, 92], [14, 50, 22], 48, 0.05),
		p('fond', 'coupe', S.reste1 - 0.15, [2, 54, 72], [8, 48, 22], [6, 50, 66], [8, 47, 22], 46, 0.08),
		p('bouchon', 'coupe', S.bouchon, [30, 66, 96], [15, 51, 22], [24, 60, 88], [15, 51, 22], 48, 0.05),
		p('gaz', 'coupe', S.gaz, [38, 66, 84], [19, 53, 22], [34, 62, 78], [18, 53, 22], 48, 0.05),
		p('coude', 'bain', S.coude, [-12, 50, 150], [20, 46, 26], [-6, 48, 140], [21, 44, 26], 56, 0.04, {coupe: G}),
		p('grosse', 'maison', S.grosse, [58, E1 + 118, 98], [34, E1 + 40, 36], [50, E1 + 108, 86], [34, E1 + 36, 38], 46, 0.06, {coupe: Ht}),
		p('coup', 'maison', S.coup, [84, E1 + 60, 262], [72, E1 + 10, 20], [66, 80, 236], [62, 26, 20], 52, 0.02),
		p('aspire', 'coupe', S.aspire, [52, 66, 196], [50, 28, 20], [42, 60, 170], [40, 34, 20], 54, 0.03),
		p('vide', 'coupe', S.vide, [30, 66, 100], [16, 50, 22], [20, 58, 86], [14, 49, 22], 50, 0.05),
		p('ajoute', 'maison', S.ajoute, [40, 210, 330], [70, 220, 20], [50, 590, 330], [84, 560, 20], 52, 0.02, {coupe: Ht}),
		p('toit', 'toit', S.toit, [11, 6.6, 21], [-1.5, 8.6, 0], [8, 7.0, 18], [-1.0, 9.2, 0], 50, 0.02, {coupe: Ht}),
		p('air', 'maison', S.air, [58, 150, 236], [50, 96, 20], [48, 72, 190], [44, 44, 20], 54, 0.03, {coupe: B}),
		p('ventil', 'toit', S.ventil, [-6, 7.4, 20], [0.8, 9.2, 0], [-4.6, 8.0, 17], [0.6, 9.3, 0], 46, 0.02, {coupe: Ht}),
		p('glou', 'evier', S.glou, [26, 54, 46], [0, 14, -6], [19, 46, 38], [0, 12, -4], 48, 0.05, {coupe: B}),
		p('manque', 'coupe', S.manque, [34, 64, 92], [15, 51, 22], [28, 60, 84], [14, 51, 22], 48, 0.05, {coupe: B}),
		p('ennemi', 'coupe', S.ennemi, [-34, 76, 104], [8, 52, 22], [-20, 70, 78], [6, 54, 22], 46, 0.06, {coupe: G}),
		p('evap', 'coupe', S.evap, [-10, 74, 60], [4, 59, 22], [-6, 72, 54], [4, 60, 22], 46, 0.10),
		p('pars', 'bain', S.pars, [-66, 150, 104], [-101, 148, 0], [-76, 149, 88], [-102, 147, 0], 46, 0.05, {coupe: G}),
		p('personne', 'bain', S.personne, [-40, 112, 74], [3, 96, 18], [-34, 108, 66], [3, 94, 18], 42, 0.09, {coupe: D}),
		p('disparait', 'coupe', S.disparait, [28, 60, 92], [9, 49, 22], [16, 54, 80], [8, 47, 22], 46, 0.05, {coupe: B}),
		p('porte', 'coupe', S.porte, [16, 52, 74], [8, 45, 22], [0, 58, 84], [8, 52, 22], 46, 0.06),
		p('bienvenue', 'bain', S.bienvenue, [66, 138, 206], [-14, 88, 30], [54, 134, 190], [-18, 90, 30], 60, 0.02, {coupe: Ht}),
		p('rentrant', 'bain', S.rentrant, [44, 138, 204], [-44, 120, 96], [32, 138, 192], [-44, 121, 96], 52, 0.05, {coupe: G}),
		p('couler', 'bain', S.couler, [-36, 122, 66], [5, 95, 20], [-30, 118, 58], [5, 94, 19], 44, 0.08, {coupe: D}),
		p('minute', 'bain', S.minute, [-34, 176, 64], [-60, 179, 0], [-40, 177, 56], [-60, 179, 0], 40, 0.05, {coupe: Ht}),
		p('lavabo', 'bain', S.lavabo - 0.30, [24, 122, 66], [0, 86, 22], [18, 118, 60], [0, 86, 22], 46, 0.07, {coupe: B}),
		p('douche', 'bain', S.douche - 0.20, [40, 150, 214], [108, 176, 190], [44, 150, 210], [108, 174, 190], 54, 0.05, {coupe: D}),
		p('evier', 'buanderie', S.evier + 0.05, [-30, 46, 48], [2, 16, -8], [-22, 42, 40], [2, 16, -8], 52, 0.06, {coupe: D}),
		p('revient', 'coupe', S.revient, [2, 66, 98], [14, 51, 22], [10, 60, 88], [14, 50, 22], 48, 0.05, {coupe: B}),
		p('va', 'bain', S.va, [62, 124, 195], [-98, 123, 155], [54, 125, 192], [-98, 123, 155], 58, 0.03, {coupe: Ht}),
		p('reste', 'bain', S.reste, [-34, 156, 180], [-92, 157, 160], [-38, 156, 178], [-92, 157, 160], 42, 0.10),
		p('appelle', 'bain', S.appelle, [52, 125, 191], [-98, 123, 155], [62, 124, 195], [-98, 123, 155], 58, 0.03),
	];
};
/* ---- le héros */
export type Objet7 = {n: 'valise' | 'ventouse' | 'cle' | 'tel'; p: V3; axe?: V3; haut?: V3; ry?: number};
export type Corps7 = {tete: NomTete; position: V3; tour: number; pose: Pose4; regard?: [number, number]; chapeau?: boolean; couche?: THREE.Quaternion; objets?: Objet7[]};
const PI = Math.PI, SEUIL: V3 = [-98, 0, 160];
export const heros = (nom: string, a: number, t: number, S: Zs): Corps7 | null => {
	const r = 0.012 * Math.sin(t * 1.7);
	switch (nom) {
		case 'entree': case 'nez': {
			const tombe = t > S.nez + 0.42, mal = t > S.nez + 0.95, x = SEUIL[0] - 16 * (1 - doux(t / 0.8)), pos: V3 = [x, 0.5 * Math.abs(Math.sin(t * 6)) * (t < 0.8 ? 1 : 0), SEUIL[2]], h: V3 = [x + 3, 74 - 2.5 * doux((t - S.nez - 0.4) / 0.2), SEUIL[2] + 27];
			return {tete: mal ? 'degout' : tombe ? 'tombe' : 'joie', position: pos, tour: -PI / 2, chapeau: true, regard: mal ? [0.10, -0.32] : tombe ? [0.05, -0.38] : [0.12, 0], objets: [{n: 'valise', p: h}],
				pose: {tete: [mal ? 0.14 : 0.02 + r, (mal ? 0.16 : -0.18) + r, mal ? -0.05 : 0.04], penche: [mal ? 0.04 : -0.02, 0, 0], droite: bras(pos, -PI / 2, [0, 0, 0], 1, h, [1, 0, 0], true), gauche: LIBRE}}; }
		case 'nez2': { const pos: V3 = [0, 0, 84], k = doux(a / 0.4); return {tete: t > S.croix - 0.5 ? 'degout' : 'tombe', position: pos, tour: 0, chapeau: false, regard: [0.10 * Math.sin(a * 5), t > S.croix - 0.5 ? 0.02 : -0.42], pose: {penche: [-0.10 - 0.02 * k, 0, 0], tete: [-0.16 + (t > S.croix - 0.5 ? 0.20 : 0), 0.05 + 0.10 * Math.sin(a * 6) * (t > S.croix - 0.5 ? 1 : 0), 0.05], gauche: LIBRE, droite: LIBRE}}; }
		case 'coude': { const e = t > S.erreur; const y = new THREE.Vector3(-1, 0.14, 0).normalize(), z = new THREE.Vector3(0.06, -0.10, -1); z.addScaledVector(y, -z.dot(y)).normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)), o = new THREE.Vector3(0, 160.4, -2).applyQuaternion(q);
			return {tete: e ? 'malin' : 'blase', position: [24 - o.x, 20 - o.y, 52 - o.z], tour: 0, couche: q, regard: e ? [0.12, 0.02] : [0.02, 0.42], pose: {tete: [0, 0, 0.05 * Math.sin(a * 2) - 0.10 - (e ? 0.10 * doux((t - S.erreur) / 0.2) : 0)], gauche: {epaule: [0.3, 0, 0.1], coude: [0.9, 0, 0]}, droite: {epaule: [0.2, 0, 0.05], coude: [0.5, 0, 0]}}}; }
		case 'rentrant': { const k = doux((t - S.demonter + 0.1) / 0.35), pos: V3 = [-48, 0, 96], tour = PI + 0.28, dir = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(0, tour, 0)); return [pos[0] + v.x, y, pos[2] + v.z]; }, d = dir(24, 150 - 62 * k, -22 + 8 * k), g = dir(-24, 146 - 60 * k, -22 + 8 * k);
			return {tete: k > 0.5 ? 'malin' : 'calme', position: pos, tour, chapeau: true, regard: [0, 0], objets: [{n: 'ventouse', p: d, axe: [0, 1, 0.0]}, {n: 'cle', p: g, axe: [0, 1, 0]}], pose: {tete: [0.0, 0.14 * Math.sin((t - S.demonter) * 9) * (k > 0.02 && t < S.demonter + 0.8 ? 1 : 0), 0.05], penche: [0, 0, 0], droite: bras(pos, tour, [0, 0, 0], 1, d, [0, 1, 0], true), gauche: bras(pos, tour, [0, 0, 0], -1, g, [0, 1, 0], true)}}; }
		case 'couler': { const pos: V3 = [16, 0, 72], o = ouvre(t, S), an = -o * 1.4, c: V3 = [7.5 + 9 * Math.cos(an), 97, 9 - 9 * Math.sin(an) + 3]; return {tete: 'calme', position: pos, tour: 0, regard: [0, -0.3], pose: {penche: [-0.10, 0, 0], tete: [-0.3, 0, 0], droite: bras(pos, 0, [-0.10, 0, 0], 1, [c[0] + 1, c[1] + 6, c[2] + 13], [0.4, 0, 1], false, [1, -0.3, 0.2]), gauche: LIBRE}}; }
		case 'va': case 'reste': case 'appelle': { const pose = doux((t - S.valise - 0.05) / 0.35), respire = nom === 'va', tel = nom === 'appelle', b = respire ? 0.05 * Math.sin(Math.min(1, a / 1.1) * PI) : 0, pos: V3 = [SEUIL[0], 0, SEUIL[2]], h: V3 = [SEUIL[0] + 3, 74 - 8.2 * pose, SEUIL[2] + 27], V = [-PI / 2, [0, 0, 0] as V3] as const;
			const o: Objet7[] = [{n: 'valise', p: h}], lib = pose >= 1; if (tel) { const T: V3 = [SEUIL[0] + 4, 156, SEUIL[2] + 12.5]; o.push({n: 'tel', p: T, axe: [0.12, 1, 0.05], haut: [0, 0, -1]}); return {tete: a < 1.0 ? 'calme' : 'malin', position: pos, tour: V[0], chapeau: true, regard: [0.14, 0.02], objets: o, pose: {tete: [0.02 + r, -0.16, 0.06], droite: bras(pos, V[0], V[1], 1, [T[0], T[1] - 1, T[2] + 2], [0.12, 1, 0.05], true, [0.8, -0.9, 0.1]), gauche: LIBRE}}; }
			return {tete: respire ? 'respire' : 'blase', position: [pos[0], b * 14, pos[2]], tour: V[0], chapeau: true, regard: respire ? [0, 0] : [0.42 * doux((a - 0.2) / 0.25) - 0.75 * doux((a - 0.8) / 0.25), -0.05], objets: o, pose: {tete: [respire ? 0.05 + b * 3 : 0.0, -0.12 + r, respire ? 0 : 0.06], droite: lib ? LIBRE : bras(pos, V[0], V[1], 1, h, [1, 0, 0], true), gauche: LIBRE}}; }
		default: return null;
	}
};
/** Ouverture du robinet du lavabo. */
export const ouvre = (t: number, S: Zs) => doux((t - S.couler - 0.42) / 0.3);
