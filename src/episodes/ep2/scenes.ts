import type {Plan, Vue} from '../../camera/camera';
import {tordre} from '../../ville/ville';
import type {Cercle} from '../../ville/Ville';

type V3 = [number, number, number];
export const rampe = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * Math.min(1, Math.max(0, (t - a) / (b - a)));
const doux = (x: number) => x * x * (3 - 2 * x);
export const glisse = (t: number, a: number, b: number, de = 0, vers = 1) => de + (vers - de) * doux(rampe(t, a, b));
/** Déplacement qui se pose avec un petit rebond. */
export const pose = (t: number, d: number, duree = 0.5) => { const x = (t - d) / duree; return x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(7.5 * x); };
const vu = (pos: V3, cible: V3, fov: number, nettete: number, flou: number): Vue => ({pos, cible, fov, nettete, flou});
const plan = (debut: number, p0: V3, c0: V3, p1: V3, c1: V3, fov = 45, nettete = 27, flou = 0, o: Partial<Plan> = {}): Plan => ({debut, de: vu(p0, c0, fov, nettete, flou), a: vu(p1, c1, fov, nettete, flou), ...o});
export const D: Partial<Plan> = {coupe: [1, 0.1]}, G: Partial<Plan> = {coupe: [-1, 0.1]}, BAS: Partial<Plan> = {coupe: [0, -1]}, HAUT: Partial<Plan> = {coupe: [0, 1]};

export type Etiq = {texte: string; ancre: V3; x: number; y: number; debut: number; fin: number; /** moitié d'écran, image coupée */ moitie?: 'haut' | 'bas'};
export type Sat = {position: V3; rotation: V3; ouvre: number; ailes: number; taille?: number};
export type Hor = {position: V3; taille: number; tours: number; ecart?: number; or?: boolean; tourne?: number};
export type Etat = {
	lieu: 'orbite' | 'rue' | 'ville' | 'nuages' | 'cuisine';
	sat?: Sat; terre: {position: V3; rayon: number; tour: number; penche: number};
	cercles: Cercle[]; points: {x: number; z: number; f: number; y?: number}[]; signaux: number;
	tel?: {dy: number; point: number; vert?: number}; perso?: {bras: [number, number, number, number]; penche: number};
	horloges: Hor[]; regle?: {a: V3; b: V3; k: number; larg: number}; ondes?: {de: V3; axe: V3; portee: number; pas: number; vitesse: number; ouverture: number; force: number};
	mesure?: number; repere?: number; cielVille?: number; trace?: number; nuages?: number; porte?: number; centre?: [number, number];
};

/** Déplacement du point : 300 m (30 unités) dans l'avenue, puis la fuite jusqu'au lac. */
export const glissade = (k: number): [number, number] => tordre(0, 30 * k);
export const LACP: [number, number] = [86, -69];
const CHEMIN: [number, number][] = (() => { const r: [number, number][] = []; for (let i = 0; i <= 60; i++) { const x = (i / 60) * LACP[0]; r.push(tordre(x, 0)); } const [a] = [r[60]]; for (let i = 1; i <= 50; i++) r.push([a[0] + (LACP[0] - a[0]) * (i / 50), a[1] + (LACP[1] - a[1]) * (i / 50)]); return r; })();
export const fuite = (k: number): [number, number] => { const u = Math.min(0.9999, Math.max(0, k)) * (CHEMIN.length - 1), i = Math.floor(u), f = u - i, a = CHEMIN[i], b = CHEMIN[i + 1] ?? a; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };

export const PLANS: Plan[] = [
	plan(0, [0, -0.6, 17], [0.4, 0.4, 0], [0.5, -0.9, 16.4], [0.6, 0.6, 0], 50),
	// 2. plongée puis passant
	plan(4.0, [0, 0, 0], [0, -10, -3], [0, 0, 0], [0, -10, -4], 60, 20, 0, BAS),
	plan(4.52, [6, 215, 22], [0, 0, -2], [2, 26, 9], [0, 0, 0], 50, 100, 0, {coupe: [0, -0.4]}),
	plan(4.98, [-4.5, -1.6, 25.5], [0.2, 0.4, 0], [-3.4, -1.9, 24], [0.2, 0.5, 0], 45, 25, 0.25, BAS),
	// 3. téléphone
	plan(5.96, [3.5, 3.2, 21], [0.2, 0.2, 0], [2.6, 2.6, 19.5], [0.2, -0.2, 0], 45, 20, 0.35, G),
	plan(7.62, [-3.2, -5.2, 11.5], [0.3, -0.6, 0], [-2.4, -4.4, 10.6], [0.3, -0.7, 0], 48, 11.5, 0.5),
	plan(9.1, [7, -2.6, 33], [0, 1.2, 0], [5.4, -2.6, 31], [0, 1.2, 0], 45, 32, 0.2, D),
	plan(10.45, [-5.6, -4.6, 14], [0, 2.2, 0], [-4.8, -4.8, 13], [0, 2.4, 0], 48, 14, 0.3),
	// 4. on l'ouvre
	plan(11.72, [10.5, 4.4, 24], [0, -0.6, 0], [8.6, 2.4, 21.5], [0, -1.2, 0], 46, 27, 0, HAUT),
	plan(14.34, [3.4, 2.6, 9.6], [0.1, 0.4, 0.4], [2.6, 2.2, 8.8], [0.1, 0.3, 0.4], 46, 9, 0.25),
	plan(15.5, [8.6, 2.0, 21.5], [0, -1.7, 0], [7.6, 1.8, 20.6], [0, -1.7, 0], 46),
	// 5. vingt mille kilomètres
	plan(17.6, [6, 34, 24], [0, 28, 0], [10, 6, 108], [0, 2, 0], 45, 60, 0, {coupe: [0, 1], pose: 3.2}),
	// 6. il parle, il n'écoute pas
	plan(21.16, [9.5, 5.5, 25], [0, -3.4, 0], [8.2, 4.5, 24], [0, -3.8, 0], 48),
	plan(23.72, [-8.5, 0.8, 14.5], [0.4, -5.2, 0], [-7.4, 0.2, 13.8], [0.4, -5.6, 0], 54),
	plan(25.6, [9.5, -1.6, 10.5], [0, -5.6, 0], [8.7, -2.0, 10], [0, -6.0, 0], 50),
	// 7. l'onde arrive, en retard
	plan(26.74, [0, 0, 0], [0, -6, -8], [0, 0, 0], [0, -7, -7], 58, 20, 0, BAS),
	plan(27.5, [3.6, -3.4, 27], [0.1, 2.0, 0], [2.6, -3.0, 25.6], [0.1, 1.6, 0], 48, 26, 0.3, BAS),
	plan(28.78, [1.5, 1.4, 27], [0, 0.4, 0], [0.6, 1.0, 25], [0, 0.4, 0], 45, 26, 0.4),
	plan(31.96, [4.2, 1.4, 15.5], [3.0, 1.1, 0], [4.0, 1.2, 14.6], [3.0, 1.0, 0], 45, 14, 0.4),
	// 8. la règle
	plan(34.18, [4.5, -4.2, 28], [0.4, 4.2, 0], [5.6, -5.4, 29], [0.4, 6.0, 0], 50, 30, 0.12),
	plan(36.72, [-2.6, -7.0, 22], [2.0, 6.8, -2], [-3.4, -7.8, 22.6], [2.4, 9.0, -4], 58, 24, 0.1),
	// 9. un seul satellite
	plan(39.96, [-26, 108, 40], [-14, 0, 13], [-23, 98, 42], [-14, 0, 13], 42, 108, 0.1, BAS),
	plan(42.32, [-40, 24, 46], [-15, 0, 11], [-34, 22, 47], [-14, 0, 11], 46, 46, 0.18),
	plan(43.92, [2, 62, 62], [-13, 0, 12], [-1, 58, 60], [-13, 0, 12], 42, 80, 0.12),
	// 10. deuxième, troisième
	plan(45.48, [-20, 74, 72], [0, 0, 11], [-15, 70, 69], [0, 0, 11], 44, 98, 0.1),
	plan(47.24, [31, 95, 54], [0, 0, 2], [26, 86, 47], [0, 0, 2], 42, 108, 0.1),
	// 11. l'horloge est nulle
	plan(50.42, [-4.6, -3.4, 29], [0.1, 1.8, 0], [-3.6, -3.0, 27.4], [0.1, 1.8, 0], 46, 28, 0.25, D),
	plan(52.26, [3.4, 2.4, 13], [0.3, 1.9, 1], [2.6, 2.2, 11.8], [0.3, 1.9, 1], 46, 12, 0.4, D),
	plan(54.62, [20, 34, 34], [1, 0, 8], [15, 33, 46], [0, 0, 16], 44, 46, 0.15, BAS),
	plan(57.0, [-24, 60, 70], [3, 0, 15], [-20, 56, 66], [3, 0, 15], 42, 80, 0.12),
	// 12. le quatrième
	plan(58.38, [-3.4, 2.6, 13.6], [0.3, 2.2, 1], [-2.8, 2.4, 12.6], [0.3, 2.2, 1], 46, 13, 0.4, G),
	plan(59.28, [16, 30, 40], [0, 1, 10], [15, 22, 30], [0, 4, 0], 46, 38, 0.15, BAS),
	// 13. là-haut, le temps
	plan(60.58, [-9.5, -4.2, 17], [0, 0.4, 0], [-7.6, -4.8, 15.6], [0, 0.6, 0], 50, 20, 0, HAUT),
	plan(62.0, [0, 0, 0], [0, 0, -1], [0, 0, 0], [0, 0, -1], 45, 10, 0, HAUT),
	plan(69.18, [6.5, 1.4, 14.5], [1.3, 0.4, 2], [5.2, 0.9, 13], [1.3, 0.4, 2], 46, 14, 0.1, HAUT),
	// 14. dix kilomètres
	plan(71.06, [-15, 22, 25], [2, 0, -2], [-17, 25, 24], [6, 0, -4], 48, 36, 0.12, BAS),
	plan(72.9, [-13, 20, 32], [2, 0, -4], [5, 21, 43], [0, 0, 0], 48, 44, 0.1),
	// 15. qui écoute
	plan(74.6, [-4.2, 3.4, 20.5], [0.2, 0.2, 0], [-3.2, 2.8, 19], [0.2, 0.2, 0], 45, 20, 0.35, HAUT),
	plan(76.98, [6.8, -6.8, 21], [0.4, 6.4, -3], [5.6, -7.2, 20], [0.4, 7.4, -3], 56, 22, 0.15),
	plan(79.08, [2.6, 1.2, 30], [-0.2, 1.2, 0], [2.0, 1.0, 28.4], [-0.2, 1.2, 0], 45, 29, 0.3),
	// 16. un frigo
	plan(82.36, [-4.5, 17, 58], [0.2, 13.4, 0], [0.4, 12.4, 14.5], [0.6, 10.2, -4], 46, 30, 0.1, {coupe: [-1, 0.1], pose: 1.35}),
	plan(84.58, [4.6, 11.4, 15.5], [0.3, 9.6, -3], [2.6, 10.6, 10.4], [0.2, 9.8, -4], 48, 16, 0.12),
];
/** Point où se trouve le passant : le carrefour (0,0). Les trois cercles s'y coupent. */
export const CERCLES: {x: number; z: number; r: number}[] = [[-15.5, 11.5], [17.5, 12.5], [1.5, -21]].map(([x, z]) => ({x, z, r: Math.hypot(x, z)}));
/** Seconde intersection des deux premiers cercles : symétrique de l'origine par rapport à la droite des centres. */
const autre = (() => { const [a, b] = CERCLES, dx = b.x - a.x, dz = b.z - a.z, k = (-a.x * dx - a.z * dz) / (dx * dx + dz * dz); return {x: 2 * (a.x + k * dx), z: 2 * (a.z + k * dz)}; })();
const possibles = new Array(26).fill(0).map((_, i) => { const c = CERCLES[0], a = Math.atan2(-c.z, -c.x) + (i / 26) * Math.PI * 2; return {x: c.x + Math.cos(a) * c.r, z: c.z + Math.sin(a) * c.r, i}; });

/** Heure des horloges : l'aiguille bat par petits pas nets, comme une vraie trotteuse rapide. */
const bat = (t: number) => { const p = t * 2, i = Math.floor(p); return (i + Math.min(1, (p - i) * 6)) / 24; };
export const DEBUT13 = 62, FIN13 = 69.18;
/** Avance de l'horloge en orbite (part de tour), très exagérée à l'image. */
export const avance = (t: number) => 0.02 + 0.30 * rampe(t, 63.0, 68.6);
export const tours13 = (t: number) => t * 0.16;

export const etat = (t: number): Etat => {
	const e: Etat = {lieu: 'orbite', terre: {position: [70, -352, -400], rayon: 330, tour: -0.92, penche: -0.50}, cercles: [], points: [], signaux: 0, horloges: []};
	const rue: Etat = {...e, lieu: 'rue', tel: {dy: 0, point: 1}}, ville: Etat = {...e, lieu: 'ville'};
	const ouvert = {position: [0, 0, 0] as V3, ailes: -0.35, taille: 1};
	const satCiel = (x: number, y: number, z: number, taille: number): Sat => ({position: [x, y, z], rotation: [0.35, 0.45 + (t - 36) * 0.03, 0.2], ouvre: 0, ailes: 0.3, taille});
	if (t < 4.0) { // il fonce vers la caméra et la frôle, juste au-dessus d'elle
		const k = rampe(t, -1.6, 4.1), z = -30 + 47.5 * k ** 1.7, h = glisse(z, 6, 17);
		return {...e, sat: {position: [-4.4 + 7.4 * k - 2.2 * h, 4.6 - 2.6 * k + 6.2 * h, z], rotation: [0.24 - 0.1 * k - 0.25 * h, 0.62 - 0.34 * k, -0.34 + 0.12 * k], ouvre: 0, ailes: -0.35}};
	}
	if (t < 4.52) return {...e, lieu: 'nuages', nuages: rampe(t, 4.0, 4.6, 0.62, 0.02)};
	if (t < 4.98) return {...ville, cercles: []};
	if (t < 5.96) return {...rue, tel: undefined, perso: {bras: [2.55 + 0.42 * Math.sin(t * 13), 0.5 * Math.sin(t * 13 + 0.6), 2.5 + 0.42 * Math.sin(t * 13 + 0.5), 0.5 * Math.sin(t * 13 + 1.2)], penche: 0.03 * Math.sin(t * 6.5)}};
	if (t < 9.1) return {...rue, tel: {dy: 0, point: pose(t, 7.62, 0.55)}};
	if (t < 11.72) { const h = glisse(t, 10.45, 10.75), v = 0.12 * Math.sin(t * 2.2); return {...rue, tel: undefined, perso: {bras: [0.16 + v * 0.3 + 0.5 * h, 0.12 + 1.25 * h, 0.16 - v * 0.3 + 0.5 * h, 0.12 + 1.25 * h], penche: 0.012 * Math.sin(t * 2)}}; }
	if (t < 17.6) return {...e, terre: {...e.terre, position: [-30, -360, -400]}, sat: {...ouvert, rotation: [0.04, 0.10 + (t - 14) * 0.02, 0.05], ouvre: pose(t, 11.95, 0.9)}};
	if (t < 21.16) return {...e, terre: {position: [0, -26, 0], rayon: 13, tour: -0.6 + t * 0.01, penche: 0.35}, sat: {position: [0, 28.2, 0], rotation: [0.12, 0.3 + t * 0.03, 0.06], ouvre: 0, ailes: -0.35, taille: 0.62}, mesure: glisse(t, 18.3, 19.3)};
	if (t < 26.74) return {...e, terre: {...e.terre, position: [-20, -372, -330]}, sat: {...ouvert, rotation: [0.03, 0.25 + (t - 23) * 0.02, 0.04], ouvre: 0}, ondes: {de: [0, -3.4, 0], axe: [0, -1, 0], portee: 46, pas: 5.2, vitesse: 8.5, ouverture: 0.40, force: Math.min(1, (t - 21.1) / 0.3)}};
	if (t < 27.5) return {...e, lieu: 'nuages', nuages: rampe(t, 26.74, 27.6, 0.34, 0.04), ondes: {de: [0, 14, 10], axe: [0, -0.72, -0.69], portee: 60, pas: 7, vitesse: 16, ouverture: 0.1, force: 1}};
	if (t < 28.78) return {...rue, signaux: 1, tel: {dy: -2.6, point: 1}, ondes: {de: [-3, 42, -28], axe: [3, -40, 27], portee: 47, pas: 6, vitesse: 14, ouverture: 0.16, force: 1}};
	if (t < 34.18) { // deux horloges : celle du message (or) et celle du téléphone, un peu plus loin dans le temps
		const n = 0.07, tb = bat(Math.min(t, 31.9)), a = pose(t, 28.82, 0.5), b = pose(t, 29.3, 0.5), g = glisse(t, 30.1, 30.7);
		return {...rue, tel: {dy: -7.4, point: 1}, horloges: [{position: [-3.05, 1.9, 0.4], taille: 2.5 * a, tours: tb, or: true}, {position: [3.05, 1.9, 0.4], taille: 2.5 * b, tours: tb + n * g, ecart: n * g}]};
	}
	if (t < 39.96) { // l'écart s'étire et devient une règle, du téléphone au satellite
		const loin = glisse(t, 36.9, 39.2), b: V3 = [4 + 7 * loin, 23 + 34 * loin, -26 - 40 * loin], k = glisse(t, 34.45, 35.7);
		const q = 1 - glisse(t, 34.18, 34.5);
		return {...rue, tel: {dy: -3.2, point: 1}, sat: {...satCiel(b[0], b[1] + 1.6, b[2], 0.62)}, regle: {a: [0.2, 1.3, 0.1], b, k: 0.03 + 0.97 * k, larg: 1.25}, horloges: q > 0.02 ? [{position: [0.4, 4.6, 0.6], taille: 2.3 * q, tours: bat(34.17) + 0.07, ecart: 0.07}] : []};
	}
	if (t < 50.42) {
		const seul = t < 45.55, k2 = glisse(t, 45.62, 46.2), k3 = glisse(t, 47.4, 47.95);
		const c: Cercle[] = [{...CERCLES[0], k: glisse(t, 40.35, 41.3), force: seul ? 1 : 0.8}, {...CERCLES[1], k: k2, force: 0.8}, {...CERCLES[2], k: k3}].filter((q) => q.k > 0);
		const pts = t < 46.2 ? possibles.map((p) => ({x: p.x, z: p.z, f: 0.66 * pose(t, 41.2 + p.i * 0.045, 0.35) * (p.i === 0 ? 1 : 1 - glisse(t, 45.75, 46.15)), y: (p.i ? 1.9 : 0) + 0.9 * Math.max(0, Math.sin((t - 43.9) * 5 - p.i * 0.5)) * rampe(t, 43.9, 44.2) * (1 - rampe(t, 45.2, 45.5))})) : [{x: 0, z: 0, f: 0.66 + 0.34 * pose(t, 48.0, 0.4)}, {...autre, y: 1.9, f: 0.66 * pose(t, 46.2, 0.4) * (1 - glisse(t, 47.95, 48.3))}];
		return {...ville, cercles: c, points: pts};
	}
	if (t < 52.26) return {...rue, tel: {dy: -2.6, point: 1}, signaux: 3};
	if (t < 54.62) return {...rue, horloges: [{position: [0.35, 3.3, 1.5], taille: 1.9, tours: bat(t) + 0.05 * Math.sin(t * 37) + 0.04 * Math.sin(t * 23), tourne: 0.10 * Math.sin(t * 41) + 0.05 * Math.sin(t * 29)}], tel: {dy: 0, point: 1}};
	if (t < 58.38) { const k = glisse(t, 55.9, 57.1), [x, z] = glissade(k); return {...ville, points: [{x, z, f: 1}], trace: k}; }
	if (t < 59.28) { const c = glisse(t, 58.75, 58.95); return {...rue, signaux: 1, horloges: [{position: [0.35, 3.3, 1.5], taille: 1.9, tours: 0.06 * Math.sin(t * 37) * (1 - c) + 0.25 * c, tourne: 0.10 * Math.sin(t * 41) * (1 - c)}]}; }
	if (t < 60.58) { const k = 1 - glisse(t, 59.42, 59.85), [x, z] = glissade(k); return {...ville, points: [{x, z, f: 1}], cielVille: 4, trace: k, repere: pose(t, 59.86, 0.4)}; }
	if (t < DEBUT13) return {...e, sat: {...ouvert, rotation: [0.06, 0.25 + (t - 61) * 0.06, 0.14], ouvre: 0}};
	if (t < FIN13) return e;
	if (t < 71.06) return {...e, sat: {position: [-3.4, 1.9, -5], rotation: [0.08, 0.45, 0.10], ouvre: 0, ailes: -0.35}, horloges: [{position: [1.4, 1.5, 2], taille: 2.05, tours: tours13(t) + avance(t), ecart: avance(t), or: true, tourne: 0.05 * Math.sin(t)}]};
	if (t < 74.6) { const k = rampe(t, 71.45, 73.75), [x, z] = fuite(k * k * (3 - 2 * k)); return {...ville, points: [{x, z, f: 1.15, y: 1.7 * (1 - rampe(k, 0.6, 0.74))}], centre: [Math.round(x / 10) * 10, Math.round(z / 10) * 10]}; }
	if (t < 82.36) return {...rue, signaux: t < 76.98 ? 0 : 4, tel: {dy: 0, point: 1}};
	return {...e, lieu: 'cuisine', porte: glisse(t, 84.75, 86.7) * 0.62};
};

export const ETIQUETTES: Etiq[] = [
	{texte: '?', ancre: [0.1, 5.9, 0], x: 760, y: 300, debut: 5.1, fin: 5.9},
	{texte: 'HORLOGE', ancre: [0.3, 1.35, 1.5], x: 770, y: 330, debut: 14.5, fin: 15.45},
	{texte: 'HORLOGE', ancre: [0.1, 0.7, 1.5], x: 820, y: 200, debut: 15.62, fin: 17.5},
	{texte: 'ANTENNE', ancre: [1.3, -3.6, 1.3], x: 830, y: 1400, debut: 15.7, fin: 17.5},
	{texte: '20 000 km', ancre: [0, 7, 0], x: 790, y: 900, debut: 19.0, fin: 21.05},
	{texte: 'ICI + HEURE', ancre: [0.6, -9, 1], x: 800, y: 1470, debut: 21.9, fin: 23.6},
	{texte: '0,07 s', ancre: [1.68, 1.47, 0.7], x: 250, y: 330, debut: 32.2, fin: 34.05},
	{texte: '300 m', ancre: [0, 0.4, 15], x: 800, y: 640, debut: 57.1, fin: 58.3},
	{texte: '+38 µs / jour', ancre: [0, 0, 0], x: 235, y: 850, debut: 66.6, fin: 69.05, moitie: 'haut'},
];
