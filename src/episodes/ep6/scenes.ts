import * as THREE from 'three';
import type {Plan, Vue} from '../../camera/camera';
import {penne, type Tas} from '../../objets/Pates';
import type {Membre, Pose4} from '../../objets/Perso4';
import type {NomTete} from './ressources';
import type {Cle} from './versions';

export type V3 = [number, number, number];
export const borne = (x: number) => Math.max(0, Math.min(1, x)), doux = (x: number) => { const u = borne(x); return u * u * (3 - 2 * u); }, rampe = (t: number, a: number, d: number) => borne((t - a) / d);
/** Lieux : table (repère : dessus de la table), four (repère : centre du plateau du micro-ondes). */
export type Lieu = 'table' | 'four';
export type Plan6 = Plan & {nom: string; lieu: Lieu};
/** Place de l'assiette sur la table, et du micro-ondes dans la cuisine. */
export const AS: V3 = [0, 0, -12], MO: V3 = [34, 21.4, -128];
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
export const plans = (S: Record<Cle, number>): Plan6[] => {
	const p = (nom: string, lieu: Lieu, debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov: number, flou = 0, o: Partial<Plan6> & {net?: number} = {}): Plan6 => { const d = (a: V3, b: V3) => o.net ?? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return {nom, lieu, debut, de: vu(p0, c0, fov, d(p0, c0), flou), a: vu(p1, c1, fov, d(p1, c1), flou), ...o}; };
	const D: [number, number] = [1, 0], G: [number, number] = [-1, 0], B: [number, number] = [0, -1], H: [number, number] = [0, 1];
	return [
		p('mord', 'table', 0, [-10, 42, 32], [-1.5, 42.5, -46], [-7, 41, 24], [-1.5, 41, -46], 40, 0.10),
		p('bord', 'table', S.bord, [3, 50, 14], [0, 1.5, -12.5], [1, 43, 8], [0, 2, -12], 42, 0.05, {coupe: B}),
		p('faim', 'table', S.faim, [2, 104, 150], [-24, -4, -45], [4, 92, 140], [-21, -2, -45], 60, 0.03, {coupe: H}),
		p('met', 'four', S.met, [-20, 24, 88], [4, 6, 0], [-14, 20, 78], [5, 7, 0], 46, 0.04, {coupe: D}),
		p('compte', 'four', S.compte, [22, 17, 56], [24, 13, 18], [24, 16.5, 47], [25, 14, 18], 38, 0.08),
		p('b1', 'table', S.b1, [16, 43, 15], [-1, 37, -44], [12, 42, 8], [-1, 37, -44], 40, 0.10, {coupe: G}),
		p('b2', 'table', S.b2, [-22, 33, 14], [-5, 33, -30], [-19, 36, 4], [-3, 35.5, -34], 38, 0.22, {coupe: D}),
		p('glacon', 'table', S.glacon - 0.12, [3, 43, 13], [-0.5, 37.5, -46], [2, 43, 6], [-0.5, 38, -46], 40, 0.10, {coupe: B}),
		p('serieux', 'table', S.serieux, [0, 45, 8], [0, 37.5, -46], [0, 45, 3], [0, 37.5, -46], 40, 0.12),
		p('quoi', 'four', S.quoi, [-38, 34, 76], [5, 7, 0], [-30, 30, 70], [5, 7, 0], 48, 0.03, {coupe: D}),
		p('envoie', 'four', S.envoie, [-15, 12, 25], [6, 7.5, -2], [-15, 11.5, 21], [6, 7.5, -2], 62, 0.05, {coupe: B}),
		p('rebond', 'four', S.rebond, [0, 13, 34], [0, 8, 0], [5, 14, 30], [0, 8, 0], 62, 0.03),
		p('croise', 'four', S.croise, [-17, 14, 25], [-3, 6.0, 0], [-14, 12.5, 21], [-4.5, 5.6, 0], 48, 0.06),
		p('crame', 'four', S.crame, [-13, 13, 11], [-6, 4, 0], [-11.5, 11, 8.5], [-6, 4, 0], 46, 0.16),
		p('six', 'four', S.six, [2, 58, 9], [0, 3, 0], [1, 51, 7], [0, 3, 0], 38, 0.03, {coupe: H}),
		p('rien', 'four', S.rien, [10, 14, 15], [0, 4.4, 0], [8, 11.5, 12], [0, 4.4, 0], 46, 0.14),
		p('tourne', 'four', S.tourne, [-24, 22, 44], [0, 4, 0], [-18, 18, 40], [0, 4.5, 0], 48, 0.05, {coupe: G}),
		p('joli', 'four', S.joli, [-11, 4.6, 24], [1, 2.4, 0], [-6, 4.2, 23], [1, 2.6, 0], 46, 0.14),
		p('chaque', 'four', S.chaque, [-4, 47, 16], [0, 3, 0], [2, 42, 14], [0, 3, 0], 42, 0.04, {coupe: H}),
		p('centre', 'four', S.centre, [6, 22, 17], [0, 4, 0], [4, 17, 13], [0, 4.4, 0], 42, 0.10),
		p('avance', 'four', S.avance, [4.5, 11.5, 9.5], [0, 5, 0], [3.5, 10.5, 8], [0, 5, 0], 42, 0.22),
		p('miskine', 'four', S.miskine, [-3, 8.6, -15.0], [0.5, 7.4, 30], [0, 8.6, -14.2], [0.5, 7.4, 30], 60, 0.03, {coupe: B, net: 26}),
		p('epais', 'four', S.epais, [6, 13, 50], [0, 7, 0], [4, 11, 42], [0, 6.6, 0], 48, 0.04, {coupe: D}),
		p('montagne', 'four', S.montagne, [-13, 3.2, 31], [0, 6.6, 0], [-9, 3, 28], [0, 6.8, 0], 56, 0.05, {coupe: G}),
		p('verite', 'four', S.verite, [3, 9, 42], [0, 6, 0], [2, 8.5, 35], [0, 5.6, 0], 46, 0.05),
		p('alors', 'table', S.alors, [-12, 46, 28], [-3, 39, -46], [-10, 45, 22], [-3, 39, -46], 42, 0.08, {coupe: H}),
		p('trou', 'table', S.trou, [18, 36, 26], [-1, 3, -13], [12, 34, 22], [-1, 2, -12], 42, 0.06, {coupe: B}),
		p('anneau', 'table', S.anneau, [1, 47, 10], [0, 1.5, -12], [0, 42, 6], [0, 1.5, -12], 42, 0.04),
		p('plus', 'four', S.plus, [-10, 21, 31], [0, 4, 0], [-6, 19, 28], [0, 4, 0], 52, 0.04, {coupe: D}),
		p('congele', 'four', S.congele, [-24, 17, 30], [0, 3.4, 0], [-18, 14, 26], [0, 3.4, 0], 44, 0.07, {coupe: H}),
		p('glace', 'four', S.glace, [2, 14, 34], [0, 6, 0], [6, 13, 30], [0, 6, 0], 54, 0.04),
		p('coin', 'four', S.coin, [19, 12, 21], [3.5, 3, 2.5], [17, 11, 19], [4, 3, 3], 44, 0.10),
		p('decong', 'four', S.decong, [-4, 13, 60], [2, 7.5, 0], [-2, 12, 54], [2, 7.5, 0], 46, 0.03, {coupe: G}),
		p('balade', 'four', S.balade, [17, 16, 25], [0, 3, 0], [13, 17, 23], [0, 3, 0], 44, 0.06, {coupe: D}),
		p('donc', 'table', S.donc, [-12, 32, 18], [0, 1.5, -12], [-9, 30, 15], [0, 1.5, -12], 42, 0.06, {coupe: H}),
		p('remue', 'table', S.remue, [16, 30, 20], [-1, 3, -13], [13, 28, 17], [-1, 3, -13], 44, 0.07),
		p('attends', 'table', S.attends, [-44, 40, 58], [0, 23, -34], [-38, 37, 52], [0, 24, -34], 46, 0.05, {coupe: G}),
		p('pile', 'table', S.pile, [-26, 106, -96], [-32, 111, -152], [-28, 108, -104], [-32, 111, -152], 36, 0.05, {coupe: H}),
		p('carre', 'table', S.carre, [-11, 47, 50], [-2, 25, -34], [-8, 45, 43], [-2, 26, -34], 48, 0.06, {coupe: B}),
	];
};
/* ---- le héros : on place sa tête, le corps suit ; la main va chercher la fourchette */
export type Fourche = {p: V3; a: V3; haut?: V3; temp?: number};
export type Corps6 = {tete: NomTete; position: V3; tour: number; pose: Pose4; regard?: [number, number]; fourche?: Fourche};
const E = (r: V3) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), v3 = (p: V3) => new THREE.Vector3(...p);
const base = (tour: number, penche: V3) => E([0, tour, 0]).multiply(E(penche));
/** Bras à deux segments : la main fermée (ou le poignet) va en `cible` (monde), la barre tenue suit `axe`. */
const bras = (position: V3, tour: number, penche: V3, s: number, cible: V3, axe: V3, serre: boolean, pole: V3 = [1, -0.7, 0.25]): Membre => {
	const inv = base(tour, penche).invert(), loc = (q: THREE.Vector3) => { q.applyQuaternion(inv); q.x *= s; return q; };
	const H = loc(v3(cible).sub(v3(position))).sub(new THREE.Vector3(19, 137.5, 0.5)), ax = loc(v3(axe)), v = serre ? new THREE.Vector3(-2.2, -35.5, 0) : new THREE.Vector3(0, -31, 0), L1 = 27, L2 = v.length(), D = Math.min(L1 + L2 - 0.3, Math.max(12, H.length())), h = H.clone().normalize();
	const x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), po = v3(pole); po.addScaledVector(h, -po.dot(h)).normalize(); const C = h.clone().multiplyScalar(x).addScaledVector(po, y), F = h.clone().multiplyScalar(D);
	const rep = (a: THREE.Vector3, z: THREE.Vector3) => { const e1 = a.clone().normalize(), e3 = z.clone().addScaledVector(e1, -z.dot(e1)).normalize(); return new THREE.Matrix4().makeBasis(e1, e3.clone().cross(e1), e3); }, n = h.clone().cross(po).normalize();
	const R1 = new THREE.Quaternion().setFromRotationMatrix(rep(C, n).multiply(rep(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1)).transpose())), R2 = new THREE.Quaternion().setFromRotationMatrix(rep(F.sub(C), ax).multiply(rep(v, new THREE.Vector3(0, 0, 1)).transpose()));
	const eu = (q: THREE.Quaternion): V3 => { const e = new THREE.Euler().setFromQuaternion(q); return [e.x, e.y, e.z]; }; return {epaule: eu(R1), coude: eu(R1.clone().invert().multiply(R2)), serre};
};
const PRISE = 14.5;
export const corps = (tete: NomTete, centre: V3, tour: number, penche: V3, rot: V3, regard: [number, number] = [0, 0], main?: {fourche?: Fourche | ((bouche: V3) => Fourche); gauche?: V3; droite?: V3}): Corps6 => {
	const q = base(tour, penche), h = new THREE.Vector3(0, 15.4, -3.2).applyQuaternion(E(rot)).add(new THREE.Vector3(0, 145, 1.5)).applyQuaternion(q), position: V3 = [centre[0] - h.x, centre[1] - h.y, centre[2] - h.z];
	const b = new THREE.Vector3(0, -7.1, -8.0).applyQuaternion(E(rot)).applyQuaternion(q), bouche: V3 = [centre[0] + b.x, centre[1] + b.y, centre[2] + b.z], f = typeof main?.fourche === 'function' ? main.fourche(bouche) : main?.fourche, a = f ? v3(f.a).normalize() : null;
	const pose = (s: number, c: V3 | undefined): Membre => c ? bras(position, tour, penche, s, c, [0.2, 0, 1], false) : {epaule: [0.42, 0, 0.12], coude: [1.05, 0, -0.1]};
	return {tete, position, tour, regard, fourche: f, pose: {penche, tete: rot, gauche: pose(-1, main?.gauche), droite: f && a ? bras(position, tour, penche, 1, [f.p[0] + a.x * PRISE, f.p[1] + a.y * PRISE, f.p[2] + a.z * PRISE], [-a.x, -a.y, -a.z], true) : pose(1, main?.droite)}};
};
const POSEE: V3 = [21, 5.5, -22], POSED: V3 = [-21, 5.5, -22];
const surTable = (T: Tas, im: number): V3 => { const k = Math.max(0, Math.min(T.images - 1, im)), i = Math.floor(k), j = Math.min(T.images - 1, i + 1), q = k - i, g = (c: number) => T.fourche[i * 3 + c] * (1 - q) + T.fourche[j * 3 + c] * q; return [AS[0] + g(0), AS[1] + g(1), AS[2] + g(2)]; };
/** Image de la simulation des pâtes selon le plan. */
export const imageTas = (nom: string, a: number, t: number, S: Record<Cle, number>) => nom === 'trou' ? 62 * borne((t - S.trou - 0.35) / 1.75) : ['anneau', 'plus', 'donc'].includes(nom) ? 62 : nom === 'remue' ? 62 + 34 * borne((a - 0.05) / 1.1) : ['attends', 'carre'].includes(nom) ? 96 : 0;
export const heros = (nom: string, a: number, t: number, S: Record<Cle, number>, T: Tas): Corps6 | null => {
	const r = 0.012 * Math.sin(t * 1.7), C: V3 = [0, 45, -48], PI = Math.PI, bouchee = (d: number, temp?: number) => (b: V3): Fourche => ({p: [b[0] - 0.55 * d, b[1] - 0.35 * d, b[2] - 1.0 + 0.75 * d], a: [-0.62, -0.30, 0.66], haut: [0, 1, 0.3], temp});
	switch (nom) {
		case 'mord': return corps('mange', [C[0], C[1] - 1, C[2] + 3], PI, [-0.05, 0, 0], [-0.06, 0.05 + r, 0], [0, -0.12], {fourche: bouchee(11 * (1 - doux(a / 0.72)) + 0.6, 1), gauche: POSEE});
		case 'faim': return corps(a < 1.05 ? 'calme' : 'malin', C, PI, [-0.03, 0, 0], [-0.22, -0.10 * doux(a), 0], [0, -0.30], {gauche: POSEE, fourche: {p: [-19, 24 + r * 20, -17], a: [0.05, -1, -0.12], haut: [0, 0, 1]}});
		case 'b1': { const k = doux((t - S.langue + 0.05) / 0.16), v = k * 0.012 * Math.sin(t * 40); return corps(k > 0.5 ? 'brule' : 'mange', [C[0] + v * 10, C[1] - 1 + 1.4 * k, C[2] + 3 - 2.5 * k], PI, [-0.05 + 0.05 * k, 0, 0], [-0.06 + 0.10 * k, 0.05, v * 2], [0, k > 0.5 ? 0.10 : -0.12], {fourche: bouchee(k > 0 ? 0.6 + 13 * k : 7 * (1 - doux(a / 0.6)) + 0.6, k > 0.5 ? undefined : 1), gauche: k > 0.5 ? [15, 25 + 3 * Math.sin(t * 22), -26] : POSEE}); }
		case 'b2': return corps('mange', [C[0], C[1] - 1, C[2] + 2], PI, [-0.05, 0, 0], [-0.08, 0.05 + r, 0], [0, -0.20], {fourche: bouchee(17 - 13 * doux(a / 1.1), -1), gauche: POSEE});
		case 'glacon': { const u = t - S.indigne, m = u < -0.05, c = m ? 0.10 * Math.max(0, Math.sin(a * 17)) : 0; return corps(m ? 'croque' : 'indigne', [C[0], C[1] - 1, C[2] + 1], PI, [-0.03, 0, 0], [-0.05 + c * 0.35 + (m ? 0 : 0.05 * doux(u / 0.1)), m ? 0.06 : 0, m ? 0.05 : 0.02 * Math.sin(t * 9)], m ? [0.25, -0.10] : [0, 0], {fourche: {p: [-15, 27 - (m ? 0 : 3 * Math.sin(u * 8)), -22], a: [-0.35, -0.75, -0.25], haut: [0.2, 0.3, 1]}, gauche: m ? POSEE : [19, 24, -20]}); }
		case 'serieux': return corps('blase', [C[0], C[1], C[2] + 1], PI, [-0.02, 0, 0], [0.0, 0.03, 0.07 * doux((a - 0.3) / 0.3)], [0, 0], {fourche: {p: [-17, 22, -22], a: [-0.35, -0.75, -0.25], haut: [0.2, 0.3, 1]}, gauche: POSEE});
		case 'miskine': return corps('blase', [1.0, 10.0 + r * 8, 40], 0, [-0.05, 0, 0], [0.02, 0.10 * Math.sin(a * 2.6), 0.05], [0.32 * Math.sin(a * 5.2), -0.10]);
		case 'alors': { const k = doux(a / 0.3); return corps(a < 0.35 ? 'calme' : 'malin', [C[0], C[1], C[2] + 2], PI, [-0.03, 0, 0], [-0.02, -0.12 + 0.12 * k, 0.05 * k], [0, 0], {fourche: {p: [-13.5, 17 + 24 * k, -24], a: [-0.12, -1, 0.05], haut: [0, 0, 1]}, gauche: POSEE}); }
		case 'trou': case 'remue': { const f = surTable(T, imageTas(nom, a, t, S)), k = nom === 'trou' ? 1 - doux(a / 0.35) : 0, fin = nom === 'trou' ? doux((t - S.trou - 2.0) / 0.3) : 0; return corps('malin', [C[0], C[1] - 2, C[2] + 3], PI, [-0.08, 0, 0], [-0.42, 0, 0], [0, -0.30], {fourche: {p: [f[0] - 9 * (k + fin), f[1] - 0.6 + 10 * (k + fin), f[2]], a: [-0.52, 0.74, -0.30], haut: [0.6, 0.5, 0.2]}, gauche: [17, 5.5, -16]}); }
		case 'attends': return corps(a < 0.7 ? 'calme' : 'blase', [C[0], C[1] - 2, C[2] + 4], PI, [-0.08, 0, 0], [-0.24, 0.0 + r, 0.06], [0, a < 0.7 ? -0.30 : 0.05], {gauche: [25, 5.5, -24], droite: [-25, 5.5, -24]});
		case 'carre': { const k = doux((t - S.bon + 0.12) / 0.15), n = t > S.bon - 0.1 ? 0.13 * Math.max(0, Math.sin((t - S.bon + 0.1) * 13)) : 0; return corps(a < 0.62 ? 'mange' : 'sourire', [C[0], C[1] - 1 - n * 5, C[2] + 3], PI, [-0.04, 0, 0], [-0.05 - n, 0.04, 0.03 * k], [0, a < 0.62 ? -0.15 : 0], {fourche: a < 0.62 ? bouchee(9 * (1 - doux(a / 0.4)) + 0.6, 0.35) : {p: [-16, 25, -20], a: [-0.18, -0.95, -0.15], haut: [0.1, 0, 1]}, gauche: POSEE}); }
		default: return null;
	}
};
/** Pâte du milieu : la plus proche de l'axe, en haut du tas. */
export const milieu = (T: Tas) => { let m = 0, v = 1e9; for (let i = 0; i < T.n; i++) { const {c} = penne(T, i, 0), s = Math.hypot(c.x, c.z) - 0.8 * c.y; if (s < v) { v = s; m = i; } } return m; };
